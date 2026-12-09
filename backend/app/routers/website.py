from fastapi import APIRouter, Depends, HTTPException, Path, Query
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require_admin
from app.models import Service, User, WebsiteContent, WebsiteInquiry
from app.schemas import MessageOut, WebsiteServiceOut
from app.website import (
    InquiryCreate,
    InquiryOut,
    InquiryPage,
    InquiryUpdate,
    WebsiteContentData,
    WebsiteSnapshot,
    default_website,
)

router = APIRouter(tags=["Website"])
SITE_ID = 1


def _snapshot(db: Session) -> WebsiteSnapshot:
    site = db.get(WebsiteContent, SITE_ID)
    if site is None:
        return WebsiteSnapshot(revision=0, content=default_website())
    return WebsiteSnapshot(revision=site.revision, content=WebsiteContentData.model_validate(site.content))


@router.get("/website/content", response_model=WebsiteContentData, response_model_exclude={"admin"})  # admin settings stay private
def public_content(db: Session = Depends(get_db)):
    content = _snapshot(db).content
    return content.model_copy(update={
        "team": [person for person in content.team if person.visible],
        "projects": [project for project in content.projects if project.visible],
    })


@router.get("/admin/website-content", response_model=WebsiteSnapshot)
def admin_content(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    return _snapshot(db)


@router.put("/admin/website-content", response_model=WebsiteSnapshot)
def save_content(
    snapshot: WebsiteSnapshot,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    revision = snapshot.revision + 1
    content = snapshot.content.model_dump(mode="json")
    conflict = "Website content was edited elsewhere. Reload the latest content before saving."

    if snapshot.revision == 0:
        db.add(WebsiteContent(id=SITE_ID, revision=revision, content=content))
    else:
        result = db.execute(
            update(WebsiteContent)
            .where(WebsiteContent.id == SITE_ID, WebsiteContent.revision == snapshot.revision)
            .values(revision=revision, content=content)
        )
        if result.rowcount != 1:
            raise HTTPException(status_code=409, detail=conflict)

    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(status_code=409, detail=conflict) from error
    return WebsiteSnapshot(revision=revision, content=snapshot.content)


@router.get("/website/services", response_model=list[WebsiteServiceOut])
def website_services(db: Session = Depends(get_db)):
    query = select(Service).where(Service.is_active.is_(True)).order_by(Service.title, Service.id)
    return db.scalars(query).all()


@router.get("/website/services/{key}", response_model=WebsiteServiceOut)
def website_service(key: str = Path(max_length=150), db: Session = Depends(get_db)):
    if key.isascii() and key.isdecimal() and len(key) <= 10 and int(key) <= 2_147_483_647:
        predicate = Service.id == int(key)
    else:
        predicate = Service.slug == key
    service = db.scalar(select(Service).where(predicate, Service.is_active.is_(True)))
    if service is None:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


@router.post("/website/contact", response_model=MessageOut, status_code=201)
def submit_inquiry(data: InquiryCreate, db: Session = Depends(get_db)):
    inquiry = WebsiteInquiry(**data.model_dump())
    db.add(inquiry)
    db.commit()
    return MessageOut(message="Your message has been sent.")


@router.get("/admin/website-inquiries", response_model=InquiryPage)
def list_inquiries(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    resolved: bool | None = None,  # e.g. ?resolved=false for the header mailbox
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    where = [] if resolved is None else [WebsiteInquiry.is_resolved == resolved]
    total = db.scalar(select(func.count(WebsiteInquiry.id)).where(*where)) or 0
    items = db.scalars(
        select(WebsiteInquiry)
        .where(*where)
        .order_by(WebsiteInquiry.created_at.desc(), WebsiteInquiry.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    return {"items": items, "total": total, "page": page, "page_size": page_size}


@router.patch("/admin/website-inquiries/{inquiry_id}", response_model=InquiryOut)
def update_inquiry(
    inquiry_id: int,
    data: InquiryUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    inquiry = db.get(WebsiteInquiry, inquiry_id)
    if inquiry is None:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    inquiry.is_resolved = data.is_resolved
    db.commit()
    db.refresh(inquiry)
    return inquiry
