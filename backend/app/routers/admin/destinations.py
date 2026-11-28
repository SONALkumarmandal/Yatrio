from decimal import Decimal
import re

from fastapi import APIRouter, Depends, HTTPException, Query, Request, UploadFile, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_admin
from app.models import Destination, User
from app.schemas.common import Page
from app.schemas.destination import DestinationOut
from app.services import cloudinary_service as cdn
from app.services.activity import log_activity

router = APIRouter(prefix="/destinations", tags=["Admin · Destinations"])


def _get(db: Session, dest_id: int) -> Destination:
    dest = db.get(Destination, dest_id)
    if not dest:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Destination not found")
    return dest


def _upload_all(files: list[UploadFile]) -> list[dict]:
    uploaded: list[dict] = []
    try:
        for f in files:
            if not f.filename:
                continue
            res = cdn.upload_file(f, "destinations", cdn.MEDIA_TYPES)
            uploaded.append({k: res[k] for k in ("url", "public_id", "resource_type", "format", "bytes")})
    except HTTPException:
        for m in uploaded:  # roll back partial uploads
            cdn.delete_asset(m["public_id"], m["resource_type"])
        raise
    return uploaded


async def _parse_request_payload(request: Request) -> tuple[dict, list[UploadFile]]:
    content_type = request.headers.get("content-type", "").lower()
    if "application/json" in content_type:
        try:
            payload = await request.json()
            return (payload or {}, [])
        except Exception:
            return ({}, [])

    form = await request.form()
    data = {}
    files: list[UploadFile] = []
    for key, val in form.multi_items():
        if isinstance(val, UploadFile):
            if val.filename:
                files.append(val)
        else:
            if key in data:
                if isinstance(data[key], list):
                    data[key].append(val)
                else:
                    data[key] = [data[key], val]
            else:
                data[key] = val
    return data, files


@router.get("", response_model=Page[DestinationOut])
def list_destinations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: str | None = None,
    country: str | None = None,
    is_published: bool | None = None,
    db: Session = Depends(get_db),
):
    q = select(Destination)
    if search:
        like = f"%{search}%"
        q = q.where(or_(Destination.title.ilike(like), Destination.city.ilike(like), Destination.description.ilike(like)))
    if country:
        q = q.where(Destination.country.ilike(country))
    if is_published is not None:
        q = q.where(Destination.is_published == is_published)
    total = db.scalar(select(func.count()).select_from(q.subquery()))
    items = db.scalars(q.order_by(Destination.created_at.desc()).offset((page - 1) * page_size).limit(page_size)).all()
    return Page(items=items, total=total, page=page, page_size=page_size)


@router.post("", response_model=DestinationOut, status_code=status.HTTP_201_CREATED)
async def create_destination(
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    data, files = await _parse_request_payload(request)
    title = data.get("title")
    if not title or not str(title).strip():
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Title is required")

    title_str = str(title).strip()
    slug_str = str(data.get("slug") or title_str.lower().replace(" ", "-")).strip()

    price_raw = data.get("price")
    price: Decimal | None = None
    if price_raw is not None and str(price_raw).strip():
        try:
            cleaned = str(price_raw).replace("₹", "").replace(",", "").strip()
            price = Decimal(cleaned)
        except Exception:
            price = None

    dur_raw = data.get("duration_days") or data.get("duration")
    duration_days: int | None = None
    if dur_raw is not None and str(dur_raw).strip():
        try:
            nums = re.findall(r"\d+", str(dur_raw))
            duration_days = int(nums[0]) if nums else 6
        except Exception:
            duration_days = None

    pub_raw = data.get("is_published")
    if pub_raw is None:
        is_published = True
    elif isinstance(pub_raw, bool):
        is_published = pub_raw
    else:
        is_published = str(pub_raw).lower() in ("true", "1", "yes")

    feat_raw = data.get("featured")
    if feat_raw is None:
        featured = False
    elif isinstance(feat_raw, bool):
        featured = feat_raw
    else:
        featured = str(feat_raw).lower() in ("true", "1", "yes")

    uploaded = _upload_all(files)
    if not uploaded:
        img_url = data.get("image_url") or data.get("image")
        if img_url:
            uploaded = [{
                "url": img_url,
                "public_id": f"dest_{slug_str}",
                "resource_type": "image",
                "format": "jpg",
                "bytes": 0,
            }]
        elif isinstance(data.get("media"), list):
            uploaded = data.get("media")

    dest = Destination(
        title=title_str,
        slug=slug_str,
        description=data.get("description"),
        country=data.get("country"),
        city=data.get("city"),
        state=data.get("state"),
        region=data.get("region"),
        label=data.get("label"),
        season=data.get("season"),
        best_for=data.get("best_for"),
        rating=str(data.get("rating") or "4.9"),
        price=price,
        duration_days=duration_days,
        is_published=is_published,
        featured=featured,
        created_by=admin.id,
        media=uploaded,
    )
    db.add(dest)
    db.commit()
    db.refresh(dest)
    log_activity(db, request, "admin.destination.create", admin.id, f"destination_id={dest.id}")
    return dest


@router.get("/{id}", response_model=DestinationOut)
def get_destination(id: int, db: Session = Depends(get_db)):
    return _get(db, id)


@router.put("/{id}", response_model=DestinationOut)
async def update_destination(
    id: int,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    dest = _get(db, id)
    data, files = await _parse_request_payload(request)

    for field in ("title", "slug", "description", "country", "city", "state", "region", "label", "season", "best_for", "rating"):
        if field in data and data[field] is not None:
            setattr(dest, field, str(data[field]))

    if "price" in data:
        price_raw = data.get("price")
        if price_raw is not None and str(price_raw).strip():
            try:
                cleaned = str(price_raw).replace("₹", "").replace(",", "").strip()
                dest.price = Decimal(cleaned)
            except Exception:
                pass
        else:
            dest.price = None

    if "duration_days" in data or "duration" in data:
        dur_raw = data.get("duration_days") or data.get("duration")
        if dur_raw is not None and str(dur_raw).strip():
            nums = re.findall(r"\d+", str(dur_raw))
            if nums:
                dest.duration_days = int(nums[0])

    if "is_published" in data:
        pub = data["is_published"]
        dest.is_published = pub if isinstance(pub, bool) else str(pub).lower() in ("true", "1", "yes")

    if "featured" in data:
        feat = data["featured"]
        dest.featured = feat if isinstance(feat, bool) else str(feat).lower() in ("true", "1", "yes")

    remove_media = data.get("remove_media") or []
    if isinstance(remove_media, str):
        remove_media = [remove_media]
    remove_set = set(remove_media)

    current = list(dest.media or [])
    to_remove = [m for m in current if m.get("public_id") in remove_set]
    for m in to_remove:
        if m.get("public_id") and not m.get("public_id").startswith("seed_") and not m.get("public_id").startswith("dest_"):
            cdn.delete_asset(m["public_id"], m.get("resource_type", "image"))

    kept = [m for m in current if m.get("public_id") not in remove_set]
    new_items = _upload_all(files)

    img_url = data.get("image_url") or data.get("image")
    if img_url:
        # replace or prepend primary image
        img_item = {
            "url": img_url,
            "public_id": f"dest_{dest.slug}",
            "resource_type": "image",
            "format": "jpg",
            "bytes": 0,
        }
        kept = [img_item] + [m for m in kept if m.get("url") != img_url]

    dest.media = kept + new_items

    db.commit()
    db.refresh(dest)
    log_activity(db, request, "admin.destination.update", admin.id, f"destination_id={id}")
    return dest


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_destination(id: int, request: Request, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    dest = _get(db, id)
    for m in dest.media or []:
        if m.get("public_id") and not m.get("public_id").startswith("seed_") and not m.get("public_id").startswith("dest_"):
            cdn.delete_asset(m["public_id"], m.get("resource_type", "image"))
    db.delete(dest)
    db.commit()
    log_activity(db, request, "admin.destination.delete", admin.id, f"destination_id={id}")
