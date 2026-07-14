"""Trending score service."""

from __future__ import annotations

from datetime import UTC, datetime

from app.models.catalog.product import Product
from app.utils.helpers import utc_now


class TrendingService:
    """
    Compute a composite trending score.

    Weights (mock-friendly):
    - sales_weight: uses is_best_seller as a sales proxy until order data exists
    - review_weight: review count
    - rating_weight: average rating
    - created_weight: recency boost
    """

    SALES_BEST_SELLER = 40.0
    REVIEW_MULTIPLIER = 2.0
    RATING_MULTIPLIER = 8.0
    CREATED_MAX = 20.0
    CREATED_HALF_LIFE_DAYS = 30.0

    def score(
        self,
        product: Product,
        *,
        review_count: int = 0,
        avg_rating: float = 0.0,
        now: datetime | None = None,
    ) -> float:
        sales_weight = self.SALES_BEST_SELLER if product.is_best_seller else 0.0
        review_weight = review_count * self.REVIEW_MULTIPLIER
        rating_weight = float(avg_rating) * self.RATING_MULTIPLIER
        created_weight = self._created_weight(product.created_at, now or utc_now())
        return sales_weight + review_weight + rating_weight + created_weight

    def _created_weight(self, created_at: datetime, now: datetime) -> float:
        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=UTC)
        if now.tzinfo is None:
            now = now.replace(tzinfo=UTC)
        age_days = max((now - created_at).total_seconds() / 86400.0, 0.0)
        # Linear decay over ~2 half-lives
        factor = max(1.0 - (age_days / (self.CREATED_HALF_LIFE_DAYS * 2)), 0.0)
        return self.CREATED_MAX * factor

    def rank(
        self,
        products: list[Product],
        *,
        stats: dict | None = None,
    ) -> list[tuple[Product, float]]:
        """Return products sorted by descending trending score.

        ``stats`` maps product_id → {"review_count": int, "avg_rating": float}.
        """
        stats = stats or {}
        scored: list[tuple[Product, float]] = []
        for product in products:
            meta = stats.get(str(product.id), stats.get(product.id, {}))
            scored.append(
                (
                    product,
                    self.score(
                        product,
                        review_count=int(meta.get("review_count", 0)),
                        avg_rating=float(meta.get("avg_rating", 0.0)),
                    ),
                )
            )
        scored.sort(key=lambda item: item[1], reverse=True)
        return scored
