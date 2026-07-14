"""Product search, filter, sort, and pagination (not in repository)."""

from __future__ import annotations

import uuid

from sqlalchemy import Select, asc, desc, func, or_, select
from sqlalchemy.orm import Session

from app.models.catalog.product import Product
from app.models.enums import ProductStatus
from app.models.inventory.inventory import Inventory
from app.models.review.review import Review
from app.repositories.catalog.brand_repository import BrandRepository
from app.repositories.catalog.category_repository import CategoryRepository
from app.repositories.catalog.product_repository import ProductRepository
from app.schemas.catalog.product import ProductListParams, ProductResponse
from app.schemas.common import PaginationMeta, build_pagination
from app.services.base import BaseService
from app.services.catalog.mappers import product_to_response
from app.services.catalog.trending_service import TrendingService


class ProductSearchService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.products = ProductRepository(db)
        self.categories = CategoryRepository(db)
        self.brands = BrandRepository(db)
        self.trending_scorer = TrendingService()

    def search(
        self,
        params: ProductListParams,
        *,
        public_only: bool = False,
    ) -> tuple[list[ProductResponse], PaginationMeta]:
        statement = self._build_query(params, public_only=public_only)

        # Trending / popular need in-memory scoring after fetch of candidates
        if params.sort == "popular":
            items, pagination = self._search_trending(params, public_only=public_only)
            self._log_search(params.search, pagination.total)
            return items, pagination

        count_base = self._build_query(params, public_only=public_only, for_count=True)
        total = self.products.count_statement(count_base)

        statement = self._apply_sort(statement, params)
        statement = statement.offset((params.page - 1) * params.page_size).limit(params.page_size)
        rows = self.products.execute_list(statement)
        pagination = build_pagination(
            page=params.page, page_size=params.page_size, total=total
        )
        self._log_search(params.search, total)
        return [product_to_response(p) for p in rows], pagination

    def _log_search(self, query: str | None, result_count: int) -> None:
        if not query or not str(query).strip():
            return
        try:
            from app.models.system.search_query_log import SearchQueryLog

            with self.db.begin_nested():
                self.db.add(
                    SearchQueryLog(
                        query=str(query).strip()[:255],
                        result_count=int(result_count),
                    )
                )
        except Exception:
            # Search logging must never break catalog search
            pass

    def _search_trending(
        self,
        params: ProductListParams,
        *,
        public_only: bool,
    ) -> tuple[list[ProductResponse], PaginationMeta]:
        statement = self._build_query(params, public_only=public_only)
        candidates = self.products.execute_list(statement.limit(500))
        stats = self._review_stats([p.id for p in candidates])
        ranked = self.trending_scorer.rank(candidates, stats=stats)
        total = len(ranked)
        start = (params.page - 1) * params.page_size
        end = start + params.page_size
        page_rows = [p for p, _ in ranked[start:end]]
        return [product_to_response(p) for p in page_rows], build_pagination(
            page=params.page, page_size=params.page_size, total=total
        )

    def featured(self, *, limit: int = 12) -> list[ProductResponse]:
        params = ProductListParams(
            page=1, page_size=limit, featured=True, sort="newest", direction="desc"
        )
        items, _ = self.search(params, public_only=True)
        return items

    def bestsellers(self, *, limit: int = 12) -> list[ProductResponse]:
        params = ProductListParams(
            page=1, page_size=limit, best_seller=True, sort="newest", direction="desc"
        )
        items, _ = self.search(params, public_only=True)
        return items

    def new_arrivals(self, *, limit: int = 12) -> list[ProductResponse]:
        params = ProductListParams(
            page=1, page_size=limit, new_arrival=True, sort="newest", direction="desc"
        )
        items, _ = self.search(params, public_only=True)
        return items

    def trending(self, *, limit: int = 12) -> list[ProductResponse]:
        params = ProductListParams(page=1, page_size=limit, sort="popular", direction="desc")
        items, _ = self.search(params, public_only=True)
        return items

    def related(self, product_id: uuid.UUID, *, limit: int = 8) -> list[ProductResponse]:
        product = self.products.get_by_id(product_id, with_details=False)
        if product is None:
            return []
        rows = self.products.list_ids(
            exclude_id=product_id,
            category_id=product.category_id,
            brand_id=product.brand_id if product.category_id is None else None,
            active_only=True,
            limit=limit,
        )
        return [product_to_response(p) for p in rows]

    def _build_query(
        self,
        params: ProductListParams,
        *,
        public_only: bool,
        for_count: bool = False,
    ) -> Select[tuple[Product]]:
        statement = self.products.base_select(with_details=not for_count)

        if public_only:
            statement = statement.where(
                Product.status == ProductStatus.ACTIVE,
                Product.is_active.is_(True),
            )
        elif params.status is not None:
            statement = statement.where(Product.status == params.status)

        if params.search:
            term = f"%{params.search.lower()}%"
            statement = statement.where(
                or_(
                    func.lower(Product.name).like(term),
                    func.lower(Product.sku).like(term),
                    func.lower(Product.slug).like(term),
                    func.lower(func.coalesce(Product.short_description, "")).like(term),
                )
            )

        category_id = self._resolve_category(params.category)
        if category_id is not None:
            statement = statement.where(Product.category_id == category_id)

        brand_id = self._resolve_brand(params.brand)
        if brand_id is not None:
            statement = statement.where(Product.brand_id == brand_id)

        if params.min_price is not None:
            statement = statement.where(Product.price >= params.min_price)
        if params.max_price is not None:
            statement = statement.where(Product.price <= params.max_price)
        if params.featured is not None:
            statement = statement.where(Product.is_featured.is_(params.featured))
        if params.best_seller is not None:
            statement = statement.where(Product.is_best_seller.is_(params.best_seller))
        if params.new_arrival is not None:
            statement = statement.where(Product.is_new_arrival.is_(params.new_arrival))
        if params.min_discount is not None:
            statement = statement.where(Product.discount_percent >= params.min_discount)

        needs_inventory = params.in_stock is not None
        if needs_inventory:
            statement = statement.outerjoin(
                Inventory,
                (Inventory.product_id == Product.id) & (Inventory.is_deleted.is_(False)),
            )
            if params.in_stock:
                statement = statement.where(Inventory.available > 0)
            else:
                statement = statement.where(
                    or_(Inventory.id.is_(None), Inventory.available <= 0)
                )

        if params.min_rating is not None:
            avg_rating = (
                select(func.avg(Review.rating))
                .where(
                    Review.product_id == Product.id,
                    Review.is_deleted.is_(False),
                )
                .correlate(Product)
                .scalar_subquery()
            )
            statement = statement.where(func.coalesce(avg_rating, 0) >= params.min_rating)

        return statement

    def _apply_sort(
        self, statement: Select[tuple[Product]], params: ProductListParams
    ) -> Select[tuple[Product]]:
        direction = asc if params.direction == "asc" else desc
        sort = params.sort

        if sort == "newest":
            return statement.order_by(desc(Product.created_at))
        if sort == "oldest":
            return statement.order_by(asc(Product.created_at))
        if sort == "price":
            return statement.order_by(direction(Product.price), desc(Product.created_at))
        if sort == "name":
            return statement.order_by(direction(Product.name))
        if sort == "best_selling":
            return statement.order_by(
                desc(Product.is_best_seller), desc(Product.created_at)
            )
        if sort == "rating":
            avg_rating = (
                select(func.avg(Review.rating))
                .where(
                    Review.product_id == Product.id,
                    Review.is_deleted.is_(False),
                )
                .correlate(Product)
                .scalar_subquery()
            )
            return statement.order_by(direction(func.coalesce(avg_rating, 0)))
        # popular handled separately
        return statement.order_by(desc(Product.created_at))

    def _resolve_category(self, value: str | None) -> uuid.UUID | None:
        if not value:
            return None
        try:
            return uuid.UUID(value)
        except ValueError:
            category = self.categories.get_by_slug(value)
            return category.id if category else uuid.UUID(int=0)  # no match sentinel

    def _resolve_brand(self, value: str | None) -> uuid.UUID | None:
        if not value:
            return None
        try:
            return uuid.UUID(value)
        except ValueError:
            brand = self.brands.get_by_slug(value)
            return brand.id if brand else uuid.UUID(int=0)

    def _review_stats(self, product_ids: list[uuid.UUID]) -> dict:
        if not product_ids:
            return {}
        statement = (
            select(
                Review.product_id,
                func.count(Review.id),
                func.avg(Review.rating),
            )
            .where(
                Review.product_id.in_(product_ids),
                Review.is_deleted.is_(False),
            )
            .group_by(Review.product_id)
        )
        result: dict = {}
        for product_id, count, avg in self.db.execute(statement).all():
            result[product_id] = {
                "review_count": int(count or 0),
                "avg_rating": float(avg or 0),
            }
            result[str(product_id)] = result[product_id]
        return result
