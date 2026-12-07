from pydantic import Field, SecretStr

from app.core.dtos import BaseDTO, BaseModelDTO
from app.user.models import UserSex


class BaseUserDTO(BaseDTO):
    """Base fields for user API"""

    username: str = Field(description="Unique username")
    name: str = Field(min_length=1, description="Professional display name")
    height: float | None = Field(default=None, description="Height in inches", gt=0)
    weight: float | None = Field(default=None, description="Weight in pounds", gt=0)
    sex: UserSex | None = Field(default=None, description="User's sex")
    age: int | None = Field(default=None, description="Age in years", gt=0)


class UserDTO(BaseModelDTO, BaseUserDTO):
    """Fields provided in the API for an application user"""

    id: int = Field(description="Primary key")
    can_login: bool = Field(description="Whether they have a usable password or not")
    is_staff: bool = Field(description="Whether a user is a staff member or not")
    is_admin: bool = Field(description="Whether a user is a system admin or not")
    is_active: bool = Field(
        description=(
            "Determines whether the user can login, and whether their metrics "
            "are counted in grouped aggregations"
        ),
        default=True,
    )


class SetPasswordMixin:
    """Add a field to a DTO for allowing setting a valid password"""

    password: SecretStr | None = Field(default=None, min_length=6)


class SetUserAccessMixin:
    """Adds fields needed to determine user's access to the api"""

    is_active: bool | None = Field(default=None)
    is_staff: bool | None = Field(default=None)
    is_admin: bool | None = Field(default=None)


class CreateUserDTO(SetPasswordMixin, SetUserAccessMixin, BaseUserDTO):
    """Fields needed to create a new user"""

    pass


class UpdateUserBaseDTO(BaseUserDTO):
    """Base fields available to update for a user"""

    username: str | None = Field(default=None)
    name: str | None = Field(default=None, min_length=1)
    height: float | None = Field(default=None, gt=0)
    weight: float | None = Field(default=None, gt=0)
    sex: UserSex | None = Field(default=None)
    age: int | None = Field(default=None, gt=0)


class UpdateUserDTO(SetPasswordMixin, SetUserAccessMixin, UpdateUserBaseDTO):
    """Fields available to update for a user"""

    pass


class UpdateMeDTO(SetPasswordMixin, UpdateUserBaseDTO):
    """Fields a user can update themselves"""

    pass
