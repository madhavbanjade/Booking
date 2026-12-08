from datetime import datetime
from functools import lru_cache
from pathlib import Path
from typing import Annotated
from urllib.parse import urlsplit

from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr, Field, StringConstraints, model_validator


def _https_url(value: str) -> str:
    parsed = urlsplit(value)
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
        raise ValueError("Enter an HTTPS URL")
    return value


def _image_url(value: str) -> str:
    path = urlsplit(value)
    if path.path.startswith("/images/") and not path.netloc and not path.scheme:
        if ".." not in path.path.split("/") and "\\" not in path.path:
            return value
    return _https_url(value)


ShortText = Annotated[str, StringConstraints(min_length=1, max_length=180)]
LongText = Annotated[str, StringConstraints(min_length=1, max_length=4000)]
ItemId = Annotated[str, StringConstraints(min_length=1, max_length=80, pattern=r"^[a-z0-9-]+$")]
ImageUrl = Annotated[str, StringConstraints(max_length=500), AfterValidator(_image_url)]
HttpsUrl = Annotated[str, StringConstraints(max_length=500), AfterValidator(_https_url)]


class ContentModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Section(ContentModel):
    eyebrow: str = Field(default="", max_length=180)
    title: ShortText
    description: str = Field(default="", max_length=4000)


class PageCopy(ContentModel):
    home_hero: Section
    home_services: Section
    home_about: Section
    home_difference: Section
    home_history: Section
    home_team: Section
    home_work: Section
    home_process: Section
    home_faq: Section
    home_cta: Section
    services: Section
    service_detail: Section
    service_booking: Section
    about: Section
    story: Section
    values: Section
    team: Section
    reviews: Section
    contact: Section
    contact_intro: Section


class Identity(ContentModel):
    name: ShortText
    initials: str = Field(min_length=1, max_length=4)
    tagline: LongText
    phone: str = Field(pattern=r"^\+?[0-9 ()-]{3,29}$")
    email: EmailStr
    address: ShortText
    hours: ShortText
    location_caption: ShortText
    legal_line: str = Field(default="", max_length=180)
    instagram_url: HttpsUrl | None = None
    facebook_url: HttpsUrl | None = None
    linkedin_url: HttpsUrl | None = None


class Images(ContentModel):
    home_background: ImageUrl
    home_foreground: ImageUrl
    home_accent: ImageUrl
    home_about_accent: ImageUrl
    about_background: ImageUrl
    about_story: ImageUrl


class Metric(ContentModel):
    id: ItemId
    value: ShortText
    label: ShortText


class TextCard(ContentModel):
    id: ItemId
    title: ShortText
    description: LongText


class Milestone(TextCard):
    year: ShortText


class PublicCard(ContentModel):
    id: ItemId
    visible: bool = True


class Worker(PublicCard):
    name: ShortText
    role: ShortText
    image: ImageUrl
    bio: str = Field(default="", max_length=1000)
    linkedin_url: HttpsUrl | None = None
    instagram_url: HttpsUrl | None = None


class Project(PublicCard):
    title: ShortText
    category: ShortText
    location: ShortText
    image: ImageUrl


class Review(PublicCard):
    name: ShortText
    location: ShortText
    service: ShortText
    category: ShortText
    quote: LongText
    rating: int = Field(ge=1, le=5)


class Ratings(ContentModel):
    label: ShortText
    average: float = Field(ge=0, le=5)
    caption: ShortText
    distribution: list[Annotated[int, Field(ge=0, le=100)]] = Field(min_length=5, max_length=5)


class Filters(ContentModel):
    services: list[ShortText] = Field(max_length=20)
    work: list[ShortText] = Field(max_length=20)
    reviews: list[ShortText] = Field(max_length=20)


class WebsiteContentData(ContentModel):
    identity: Identity
    sections: PageCopy
    images: Images
    inspection_label: ShortText
    experience: Metric
    metrics: list[Metric] = Field(max_length=8)
    credentials: list[ShortText] = Field(max_length=12)
    home_checklist: list[ShortText] = Field(max_length=16)
    service_inclusions: list[ShortText] = Field(max_length=20)
    differences: list[TextCard] = Field(max_length=16)
    milestones: list[Milestone] = Field(max_length=30)
    values: list[TextCard] = Field(max_length=16)
    process: list[TextCard] = Field(max_length=12)
    questions: list[TextCard] = Field(max_length=40)
    team: list[Worker] = Field(max_length=100)
    projects: list[Project] = Field(max_length=100)
    reviews: list[Review] = Field(max_length=100)
    ratings: Ratings
    filters: Filters

    @model_validator(mode="after")
    def unique_card_ids(self) -> "WebsiteContentData":
        for collection in (
            self.metrics, self.differences, self.milestones, self.values, self.process,
            self.questions, self.team, self.projects, self.reviews,
        ):
            if len({card.id for card in collection}) != len(collection):
                raise ValueError("Each card in a collection must have a unique ID")
        return self


class WebsiteSnapshot(ContentModel):
    revision: int = Field(ge=0)
    content: WebsiteContentData


@lru_cache(maxsize=1)
def default_website() -> WebsiteContentData:
    source = Path(__file__).with_name("website_defaults.json")
    return WebsiteContentData.model_validate_json(source.read_text(encoding="utf-8"))


class InquiryCreate(ContentModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    message: str = Field(min_length=1, max_length=4000)


class InquiryOut(InquiryCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    is_resolved: bool
    created_at: datetime


class InquiryPage(BaseModel):
    items: list[InquiryOut]
    total: int
    page: int
    page_size: int


class InquiryUpdate(ContentModel):
    is_resolved: bool
