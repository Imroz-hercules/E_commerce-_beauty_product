"""Product admin/public API routes."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.security import HTTPAuthorizationCredentials

from app.api import success_response
from app.dependencies import DbSession, bearer_scheme, get_current_user, require_permission
from app.exceptions.base import UnauthorizedException
from app.models.auth.user import User
from app.schemas.catalog.product import (
    ProductCreate,
    ProductFeaturedUpdate,
    ProductImageCreate,
    ProductImageReorder,
    ProductImageResponse,
    ProductImageUpdate,
    ProductListParams,
    ProductResponse,
    ProductStatusUpdate,
    ProductStockUpdate,
    ProductUpdate,
)
from app.schemas.common import APIResponse
from app.security.permissions import Permission
from app.services.catalog.product_image_service import ProductImageService
from app.services.catalog.product_service import ProductService

router = APIRouter(prefix="/products", tags=["Products"])


def _user_has_products_read(user: User | None) -> bool:
    if user is None or user.role is None:
        return False
    if user.role.slug == "admin":
        return True
    return any(p.key == Permission.PRODUCTS_READ.value for p in user.role.permissions)


def get_optional_user(
    db: DbSession,
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(bearer_scheme)
    ] = None,
) -> User | None:
    if credentials is None:
        return None
    try:
        return get_current_user(db, credentials)
    except UnauthorizedException:
        return None


@router.get("", response_model=APIResponse[list[ProductResponse]])
def list_products(
    db: DbSession,
    params: Annotated[ProductListParams, Depends()],
    user: Annotated[User | None, Depends(get_optional_user)] = None,
) -> APIResponse[list[ProductResponse]]:
    public_only = not _user_has_products_read(user)
    data, pagination = ProductService(db).list_products(params, public_only=public_only)
    return success_response(data, message="Products fetched successfully", pagination=pagination)


@router.post(
    "",
    response_model=APIResponse[ProductResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_product(
    payload: ProductCreate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_CREATE))],
) -> APIResponse[ProductResponse]:
    data = ProductService(db).create(payload, actor_id=user.id)
    return success_response(data, message="Product created successfully")


@router.get("/slug/{slug}", response_model=APIResponse[ProductResponse])
def get_product_by_slug(slug: str, db: DbSession) -> APIResponse[ProductResponse]:
    data = ProductService(db).get_by_slug(slug, public_only=True)
    return success_response(data, message="Product fetched successfully")


@router.get("/related/{product_id}", response_model=APIResponse[list[ProductResponse]])
def related_products(
    product_id: uuid.UUID,
    db: DbSession,
) -> APIResponse[list[ProductResponse]]:
    from app.services.catalog.product_search_service import ProductSearchService

    data = ProductSearchService(db).related(product_id)
    return success_response(data, message="Related products fetched successfully")


@router.get("/{product_id}", response_model=APIResponse[ProductResponse])
def get_product(
    product_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User | None, Depends(get_optional_user)] = None,
) -> APIResponse[ProductResponse]:
    public_only = not _user_has_products_read(user)
    data = ProductService(db).get(product_id, public_only=public_only)
    return success_response(data, message="Product fetched successfully")


@router.put("/{product_id}", response_model=APIResponse[ProductResponse])
def update_product(
    product_id: uuid.UUID,
    payload: ProductUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[ProductResponse]:
    data = ProductService(db).update(product_id, payload, actor_id=user.id)
    return success_response(data, message="Product updated successfully")


@router.delete("/{product_id}", response_model=APIResponse[None])
def delete_product(
    product_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_DELETE))],
) -> APIResponse[None]:
    ProductService(db).delete(product_id, actor_id=user.id)
    return success_response(message="Product deleted successfully")


@router.patch("/{product_id}/status", response_model=APIResponse[ProductResponse])
def patch_product_status(
    product_id: uuid.UUID,
    payload: ProductStatusUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[ProductResponse]:
    data = ProductService(db).update_status(product_id, payload, actor_id=user.id)
    return success_response(data, message="Product status updated successfully")


@router.patch("/{product_id}/featured", response_model=APIResponse[ProductResponse])
def patch_product_featured(
    product_id: uuid.UUID,
    payload: ProductFeaturedUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[ProductResponse]:
    data = ProductService(db).update_featured(product_id, payload, actor_id=user.id)
    return success_response(data, message="Product featured flag updated successfully")


@router.patch("/{product_id}/stock", response_model=APIResponse[ProductResponse])
def patch_product_stock(
    product_id: uuid.UUID,
    payload: ProductStockUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[ProductResponse]:
    data = ProductService(db).update_stock(product_id, payload, actor_id=user.id)
    return success_response(data, message="Product stock updated successfully")


@router.post(
    "/{product_id}/images",
    response_model=APIResponse[ProductImageResponse],
    status_code=status.HTTP_201_CREATED,
)
def add_product_image(
    product_id: uuid.UUID,
    payload: ProductImageCreate,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[ProductImageResponse]:
    data = ProductImageService(db).add(product_id, payload)
    return success_response(data, message="Product image added successfully")


@router.patch(
    "/{product_id}/images/reorder",
    response_model=APIResponse[list[ProductImageResponse]],
)
def reorder_product_images(
    product_id: uuid.UUID,
    payload: ProductImageReorder,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[list[ProductImageResponse]]:
    data = ProductImageService(db).reorder(product_id, payload)
    return success_response(data, message="Product images reordered successfully")


@router.put(
    "/{product_id}/images/{image_id}",
    response_model=APIResponse[ProductImageResponse],
)
def update_product_image(
    product_id: uuid.UUID,
    image_id: uuid.UUID,
    payload: ProductImageUpdate,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[ProductImageResponse]:
    data = ProductImageService(db).update(product_id, image_id, payload)
    return success_response(data, message="Product image updated successfully")


@router.delete(
    "/{product_id}/images/{image_id}",
    response_model=APIResponse[None],
)
def delete_product_image(
    product_id: uuid.UUID,
    image_id: uuid.UUID,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.PRODUCTS_DELETE))],
) -> APIResponse[None]:
    ProductImageService(db).delete(product_id, image_id)
    return success_response(message="Product image deleted successfully")


@router.patch(
    "/{product_id}/images/{image_id}/thumbnail",
    response_model=APIResponse[ProductImageResponse],
)
def set_product_thumbnail(
    product_id: uuid.UUID,
    image_id: uuid.UUID,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[ProductImageResponse]:
    data = ProductImageService(db).set_thumbnail(product_id, image_id)
    return success_response(data, message="Product thumbnail updated successfully")
