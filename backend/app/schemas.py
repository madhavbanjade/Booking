from datetime import date, datetime, time

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models import AppointmentStatus, PaymentStatus, UserRole


# ---------- Generic ----------
class MessageOut(BaseModel):
    message: str


class TokenIn(BaseModel):
    token: str


# ---------- Users and auth ----------
class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    password: str = Field(min_length=8, max_length=128)
    turnstile_token: str | None = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class ForgotPasswordIn(BaseModel):
    email: EmailStr


class ResetPasswordIn(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class ProfileUpdate(BaseModel):
    """Change your own name or email. Changing the email needs your current password."""
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    current_password: str | None = Field(default=None, max_length=128)


class PasswordChange(BaseModel):
    current_password: str = Field(max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    phone: str | None
    role: UserRole
    is_email_verified: bool


# ---------- Services ----------
class ServiceBase(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    description: str = Field(min_length=10)
    image_url: str | None = Field(default=None, max_length=500)


class ServiceWebsiteFields(BaseModel):
    slug: str | None = Field(default=None, max_length=150, pattern=r"^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")
    category: str | None = Field(default=None, min_length=1, max_length=80)
    detail: str | None = Field(default=None, min_length=1, max_length=4000)
    featured: bool = False
    featured_order: int | None = Field(default=None, ge=0, le=9999)


class ServiceCreate(ServiceBase, ServiceWebsiteFields):
    is_active: bool = True


class ServiceUpdate(ServiceWebsiteFields):
    title: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = Field(default=None, min_length=10)
    image_url: str | None = Field(default=None, max_length=500)
    is_active: bool | None = None


class ServiceOut(ServiceBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    is_active: bool


class WebsiteServiceOut(ServiceOut, ServiceWebsiteFields):
    pass


class UploadOut(BaseModel):
    url: str


# ---------- Appointments ----------
class AppointmentCreate(BaseModel):
    service_id: int
    preferred_date: date
    preferred_time: time
    message: str | None = Field(default=None, max_length=2000)

    @field_validator("preferred_date")
    @classmethod
    def date_not_in_past(cls, value: date) -> date:
        if value < date.today():
            raise ValueError("Preferred date cannot be in the past")
        return value


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus
    admin_note: str | None = Field(default=None, max_length=2000)


class AppointmentPaymentUpdate(BaseModel):
    payment_status: PaymentStatus


class AppointmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    service: ServiceOut
    preferred_date: date
    preferred_time: time
    message: str | None
    status: AppointmentStatus
    admin_note: str | None
    payment_status: PaymentStatus
    created_at: datetime


class AppointmentAdminOut(AppointmentOut):
    user: UserOut


class AppointmentAdminPage(BaseModel):
    items: list[AppointmentAdminOut]
    total: int
    page: int
    page_size: int


class AppointmentStats(BaseModel):
    total: int
    pending: int
    approved: int
    rejected: int
    completed: int
