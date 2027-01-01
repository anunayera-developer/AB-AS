import hashlib
import json
import os
import re
from collections import defaultdict
from datetime import datetime, timezone, timedelta
from pathlib import Path

from PIL import Image, ImageOps
import pillow_heif

pillow_heif.register_heif_opener()

ROOT_DIR = Path(r"d:\world")
PHOTOS_SRC = ROOT_DIR / "photos"
PUBLIC_MEDIA = ROOT_DIR / "public" / "media"
FULL_DIR = PUBLIC_MEDIA / "full"
THUMB_DIR = PUBLIC_MEDIA / "thumb"
OUTPUT_JSON = ROOT_DIR / "src" / "data" / "memories.json"

IST = timezone(timedelta(hours=5, minutes=30))
SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic"}

FOLDER_META = {
    "first photo": {
        "chapterId": "ch-12",
        "eventKey": "august-17",
        "eventName": "August 17 — Our First Everything",
        "defaultCaption": "Our first picture. The beginning of so many more.",
    },
    "fisrt date": {
        "chapterId": "ch-13",
        "eventKey": "first-date",
        "eventName": "First Date",
        "defaultCaption": "Our first date, turning ordinary moments into forever.",
    },
    "onam": {
        "chapterId": "ch-14",
        "eventKey": "onam",
        "eventName": "Our First Onam",
        "defaultCaption": "Our first Onam together, wrapped in smiles and tradition.",
    },
    "second date": {
        "chapterId": "ch-16",
        "eventKey": "second-date",
        "eventName": "Second Date",
        "defaultCaption": "Another date, another memory I never want to forget.",
    },
    "ottamind date": {
        "chapterId": "ch-17",
        "eventKey": "ottamind",
        "eventName": "Ottamind",
        "defaultCaption": "A chapter that belongs only to the two of us.",
    },
    "car date": {
        "chapterId": "ch-18",
        "eventKey": "car-dates",
        "eventName": "Car Dates",
        "defaultCaption": "Just you, me, the road, and nowhere we'd rather be.",
    },
    "moments": {
        "chapterId": "ch-19",
        "eventKey": "random-moments",
        "eventName": "Our Little Moments",
        "defaultCaption": "An unplanned little moment that became a favourite memory.",
    },
    "mountain date": {
        "chapterId": "ch-mountain-date",
        "eventKey": "mountain-date",
        "eventName": "Mountain Date",
        "defaultCaption": "Cool air, quiet views, and you right beside me.",
    },
    "her bithday": {
        "chapterId": "ch-her-birthday",
        "eventKey": "her-birthday",
        "eventName": "Her Birthday",
        "defaultCaption": "Celebrating the day the world was blessed with you.",
    },
    "forum mall": {
        "chapterId": "ch-forum-mall",
        "eventKey": "forum-mall",
        "eventName": "Forum Mall",
        "defaultCaption": "Wandering together through bright lights and easy laughter.",
    },
    "science park": {
        "chapterId": "ch-science-park",
        "eventKey": "science-park",
        "eventName": "Science Park",
        "defaultCaption": "Curious walks and quiet smiles at Science Park.",
    },
    "mandhi": {
        "chapterId": "ch-mandhi",
        "eventKey": "mandhi",
        "eventName": "Mandhi Date",
        "defaultCaption": "Good food tastes even better when I'm sharing it with you.",
    },
    "youth day": {
        "chapterId": "ch-youth-day",
        "eventKey": "youth-day",
        "eventName": "Youth Day",
        "defaultCaption": "Making memories together on Youth Day.",
    },
    "my lady": {
        "chapterId": "ch-my-lady",
        "eventKey": "my-lady",
        "eventName": "My Lady",
        "defaultCaption": "Every frame of you is my favourite work of art.",
    },
}

SPECIAL_CAPTIONS = {
    "first photo.heic": "Our first picture. The beginning of so many more.",
    "first kiss.heic": "Our first kiss — the moment time stood still.",
    "eyes.heic": "The eyes I fell for on April 10th.",
}


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def parse_exif_datetime(img: Image.Image) -> datetime | None:
    exif = img.getexif()
    if not exif:
        return None
    raw_dt = exif.get(36867) or exif.get(36868) or exif.get(306)
    offset_str = None
    try:
        exif_ifd = exif.get_ifd(0x8769)
        if exif_ifd:
            raw_dt = exif_ifd.get(36867) or exif_ifd.get(36868) or raw_dt
            offset_str = exif_ifd.get(36881) or exif_ifd.get(36880)
    except Exception:
        pass

    if not raw_dt or not isinstance(raw_dt, str):
        return None

    raw_dt = raw_dt.strip().replace("\x00", "")
    for fmt in ("%Y:%m:%d %H:%M:%S", "%Y-%m-%d %H:%M:%S"):
        try:
            dt = datetime.strptime(raw_dt, fmt)
            if offset_str and isinstance(offset_str, str):
                m = re.match(r"^([+-])(\d{2}):?(\d{2})$", offset_str.strip())
                if m:
                    sign = 1 if m.group(1) == "+" else -1
                    tz = timezone(
                        sign * timedelta(hours=int(m.group(2)), minutes=int(m.group(3)))
                    )
                    dt = dt.replace(tzinfo=tz).astimezone(IST)
                    return dt
            return dt.replace(tzinfo=IST)
        except ValueError:
            continue
    return None


def main() -> None:
    FULL_DIR.mkdir(parents=True, exist_ok=True)
    THUMB_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)

    seen_hashes: dict[str, str] = {}
    duplicates_skipped: list[dict[str, str]] = []
    unresolved: list[str] = []
    by_event_counts: dict[str, int] = defaultdict(int)

    photos_out = []
    eyes_photo = None
    total_scanned = 0
    heic_converted = 0

    for dirpath, _, filenames in os.walk(PHOTOS_SRC):
        for fn in sorted(filenames):
            src_path = Path(dirpath) / fn
            ext = src_path.suffix.lower()
            if ext not in SUPPORTED_EXTS:
                continue

            total_scanned += 1
            rel_path = src_path.relative_to(PHOTOS_SRC)
            folder_name = rel_path.parent.name if rel_path.parent != Path(".") else "(root)"

            file_bytes = src_path.read_bytes()
            file_hash = hashlib.md5(file_bytes).hexdigest()
            if file_hash in seen_hashes:
                duplicates_skipped.append(
                    {
                        "skipped": str(rel_path).replace("\\", "/"),
                        "duplicateOf": seen_hashes[file_hash],
                    }
                )
                continue
            seen_hashes[file_hash] = str(rel_path).replace("\\", "/")

            if ext == ".heic":
                heic_converted += 1

            with Image.open(src_path) as raw_img:
                capture_dt = parse_exif_datetime(raw_img)
                oriented = ImageOps.exif_transpose(raw_img)
                if oriented.mode in ("RGBA", "P") and ext != ".png":
                    oriented = oriented.convert("RGB")
                elif oriented.mode not in ("RGB", "RGBA"):
                    oriented = oriented.convert("RGB")

                width, height = oriented.size
                aspect_ratio = round(width / height, 4) if height else 1.0

                is_eyes = folder_name == "(root)" and fn.lower() == "eyes.heic"
                folder_slug = "finale" if is_eyes else slugify(folder_name)
                stem_slug = slugify(src_path.stem)

                out_ext = ".png" if ext == ".png" else ".jpg"
                full_subdir = FULL_DIR / folder_slug
                thumb_subdir = THUMB_DIR / folder_slug
                full_subdir.mkdir(parents=True, exist_ok=True)
                thumb_subdir.mkdir(parents=True, exist_ok=True)

                full_filename = f"{stem_slug}{out_ext}"
                thumb_filename = f"{stem_slug}.webp"

                full_out_path = full_subdir / full_filename
                thumb_out_path = thumb_subdir / thumb_filename

                # Save clean, auto-oriented full image without GPS/private EXIF
                if out_ext == ".png":
                    oriented.save(full_out_path, format="PNG", optimize=True)
                else:
                    if oriented.mode != "RGB":
                        oriented = oriented.convert("RGB")
                    oriented.save(
                        full_out_path,
                        format="JPEG",
                        quality=92,
                        optimize=True,
                        progressive=True,
                    )

                # Save optimized WebP thumbnail (max 720px on longest side)
                thumb_img = oriented.copy()
                thumb_img.thumbnail((720, 720), Image.Resampling.LANCZOS)
                if thumb_img.mode not in ("RGB", "RGBA"):
                    thumb_img = thumb_img.convert("RGB")
                thumb_img.save(thumb_out_path, format="WEBP", quality=82, method=4)

            full_url = f"./media/full/{folder_slug}/{full_filename}"
            thumb_url = f"./media/thumb/{folder_slug}/{thumb_filename}"

            if capture_dt:
                iso_date = capture_dt.isoformat()
                display_date = capture_dt.strftime("%d %B %Y")
                month_key = capture_dt.strftime("%Y-%m")
                month_label = capture_dt.strftime("%B %Y")
                year_str = capture_dt.strftime("%Y")
            else:
                iso_date = None
                display_date = None
                month_key = None
                month_label = None
                year_str = None

            if is_eyes:
                eyes_photo = {
                    "id": "finale-eyes",
                    "filename": fn,
                    "fullUrl": full_url,
                    "thumbUrl": thumb_url,
                    "width": width,
                    "height": height,
                    "aspectRatio": aspect_ratio,
                    "captureDate": iso_date,
                    "displayDate": display_date,
                    "monthKey": month_key,
                    "monthLabel": month_label,
                    "year": year_str,
                    "chapterId": "finale-eyes",
                    "eventKey": "those-eyes",
                    "eventName": "Those Eyes",
                    "caption": SPECIAL_CAPTIONS.get(
                        fn.lower(), "The eyes I fell for on April 10th."
                    ),
                    "reservedForFinale": True,
                }
                by_event_counts["Those Eyes (Finale)"] += 1
                continue

            meta = FOLDER_META.get(folder_name.lower())
            if not meta:
                unresolved.append(str(rel_path).replace("\\", "/"))
                meta = {
                    "chapterId": "ch-19",
                    "eventKey": "random-moments",
                    "eventName": "Our Little Moments",
                    "defaultCaption": "A treasured moment from our story.",
                }

            caption = SPECIAL_CAPTIONS.get(fn.lower(), meta["defaultCaption"])
            photo_entry = {
                "id": f"{folder_slug}-{stem_slug}",
                "filename": fn,
                "folder": folder_name,
                "fullUrl": full_url,
                "thumbUrl": thumb_url,
                "width": width,
                "height": height,
                "aspectRatio": aspect_ratio,
                "captureDate": iso_date,
                "displayDate": display_date,
                "monthKey": month_key,
                "monthLabel": month_label,
                "year": year_str,
                "chapterId": meta["chapterId"],
                "eventKey": meta["eventKey"],
                "eventName": meta["eventName"],
                "caption": caption,
                "reservedForFinale": False,
            }
            photos_out.append(photo_entry)
            by_event_counts[meta["eventName"]] += 1

    # Sort photos chronologically (undated placed at end, sorted by folder & filename)
    photos_out.sort(
        key=lambda p: (
            p["captureDate"] is None,
            p["captureDate"] or "9999-99-99",
            p["folder"],
            p["filename"],
        )
    )

    data = {
        "generatedAt": datetime.now(IST).isoformat(),
        "stats": {
            "totalScanned": total_scanned,
            "uniquePhotos": len(photos_out) + (1 if eyes_photo else 0),
            "albumPhotos": len(photos_out),
            "duplicatesSkipped": duplicates_skipped,
            "heicConverted": heic_converted,
            "unresolved": unresolved,
            "byEvent": dict(sorted(by_event_counts.items())),
        },
        "eyesPhoto": eyes_photo,
        "photos": photos_out,
    }

    OUTPUT_JSON.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Indexed {data['stats']['uniquePhotos']} unique photos ({total_scanned} scanned, {len(duplicates_skipped)} duplicates skipped, {heic_converted} HEIC converted).")
    for ev, cnt in data["stats"]["byEvent"].items():
        print(f"  {ev}: {cnt}")


if __name__ == "__main__":
    main()
