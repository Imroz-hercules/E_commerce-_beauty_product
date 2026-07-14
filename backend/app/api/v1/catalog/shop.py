"""Public shop / home / search API routes."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.api import success_response
from app.dependencies import DbSession
from app.schemas.catalog.product import ProductListParams, ProductResponse, ShopQuery
from app.schemas.common import APIResponse
from app.services.catalog.product_search_service import ProductSearchService
from app.services.catalog.product_service import ProductService

router = APIRouter(tags=["Shop"])


@router.get("/shop", response_model=APIResponse[list[ProductResponse]])
def shop_catalog(
    db: DbSession,
    params: Annotated[ShopQuery, Depends()],
) -> APIResponse[list[ProductResponse]]:
    data, pagination = ProductService(db).list_products(params, public_only=True)
    return success_response(
        data, message="Shop products fetched successfully", pagination=pagination
    )


@router.get("/search", response_model=APIResponse[list[ProductResponse]])
def search_products(
    db: DbSession,
    params: Annotated[ProductListParams, Depends()],
) -> APIResponse[list[ProductResponse]]:
    data, pagination = ProductSearchService(db).search(params, public_only=True)
    return success_response(
        data, message="Search results fetched successfully", pagination=pagination
    )


@router.get("/home/featured", response_model=APIResponse[list[ProductResponse]])
def home_featured(
    db: DbSession,
    limit: int = Query(12, ge=1, le=50),
) -> APIResponse[list[ProductResponse]]:
    data = ProductSearchService(db).featured(limit=limit)
    return success_response(data, message="Featured products fetched successfully")


@router.get("/home/bestsellers", response_model=APIResponse[list[ProductResponse]])
def home_bestsellers(
    db: DbSession,
    limit: int = Query(12, ge=1, le=50),
) -> APIResponse[list[ProductResponse]]:
    data = ProductSearchService(db).bestsellers(limit=limit)
    return success_response(data, message="Best sellers fetched successfully")


@router.get("/home/trending", response_model=APIResponse[list[ProductResponse]])
def home_trending(
    db: DbSession,
    limit: int = Query(12, ge=1, le=50),
) -> APIResponse[list[ProductResponse]]:
    data = ProductSearchService(db).trending(limit=limit)
    return success_response(data, message="Trending products fetched successfully")


@router.get("/home/new-arrivals", response_model=APIResponse[list[ProductResponse]])
def home_new_arrivals(
    db: DbSession,
    limit: int = Query(12, ge=1, le=50),
) -> APIResponse[list[ProductResponse]]:
    data = ProductSearchService(db).new_arrivals(limit=limit)
    return success_response(data, message="New arrivals fetched successfully")
