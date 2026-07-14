"""Application-specific exception hierarchy."""

from typing import Any


class AppException(Exception):
    """Base application exception."""

    def __init__(
        self,
        message: str = "An application error occurred",
        *,
        code: str = "app_error",
        status_code: int = 400,
        errors: list[Any] | None = None,
    ) -> None:
        self.message = message
        self.code = code
        self.status_code = status_code
        self.errors = errors or []
        super().__init__(message)


class NotFoundException(AppException):
    """Resource was not found."""

    def __init__(
        self,
        message: str = "Resource not found",
        errors: list[Any] | None = None,
    ) -> None:
        super().__init__(message, code="not_found", status_code=404, errors=errors)


class ValidationException(AppException):
    """Request failed validation."""

    def __init__(
        self,
        message: str = "Validation failed",
        errors: list[Any] | None = None,
    ) -> None:
        super().__init__(message, code="validation_error", status_code=422, errors=errors)


class UnauthorizedException(AppException):
    """Authentication required or failed."""

    def __init__(
        self,
        message: str = "Unauthorized",
        errors: list[Any] | None = None,
    ) -> None:
        super().__init__(message, code="unauthorized", status_code=401, errors=errors)


class ForbiddenException(AppException):
    """Authenticated but not allowed."""

    def __init__(
        self,
        message: str = "Forbidden",
        errors: list[Any] | None = None,
    ) -> None:
        super().__init__(message, code="forbidden", status_code=403, errors=errors)


class ConflictException(AppException):
    """Conflict with current resource state."""

    def __init__(
        self,
        message: str = "Conflict",
        errors: list[Any] | None = None,
    ) -> None:
        super().__init__(message, code="conflict", status_code=409, errors=errors)


class BusinessException(AppException):
    """Domain/business rule violation."""

    def __init__(
        self,
        message: str = "Business rule violation",
        errors: list[Any] | None = None,
    ) -> None:
        super().__init__(message, code="business_error", status_code=400, errors=errors)
