from __future__ import annotations

import json
import time
import urllib.parse
import urllib.request
from dataclasses import dataclass
from typing import Dict, Optional, Tuple


WIKIMEDIA_API = "https://commons.wikimedia.org/w/api.php"


@dataclass
class ReferenceMeta:
    image_url: str
    page_url: str
    title: str
    license_short: str
    artist: str
    source: str


_CACHE: Dict[str, Tuple[float, Optional[ReferenceMeta]]] = {}
_TTL_SECONDS = 60 * 60 * 12  # 12 hours


def _http_get_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "SignBridge/1.0 (educational demo)"})
    with urllib.request.urlopen(req, timeout=8) as resp:
        data = resp.read().decode("utf-8", errors="replace")
    return json.loads(data)


def _search_terms(category: str, gesture: str) -> list[str]:
    category = (category or "").strip().lower()
    gesture = (gesture or "").strip()
    if not gesture:
        return []

    # Prefer ISL terms first, then generic fallback.
    if category == "alphabets":
        return [
            f"Indian Sign Language alphabet {gesture} hand",
            f"ISL alphabet {gesture} hand",
            f"fingerspelling {gesture} hand",
        ]
    if category == "numbers":
        return [
            f"Indian Sign Language number {gesture} hand",
            f"ISL number {gesture} hand",
            f"sign language number {gesture} hand",
        ]

    return [
        f"Indian Sign Language sign {gesture} hand",
        f"ISL sign {gesture} hand",
        f"sign language {gesture} hand",
    ]


def _commons_file_for_query(query: str) -> Optional[str]:
    params = {
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrsearch": query,
        "gsrnamespace": "6",  # File:
        "gsrlimit": "5",
        "prop": "info",
        "inprop": "url",
    }
    url = WIKIMEDIA_API + "?" + urllib.parse.urlencode(params)
    data = _http_get_json(url)
    pages = (data.get("query") or {}).get("pages") or {}
    if not pages:
        return None
    # Return the first reasonable file title; we filter later by mime.
    first = next(iter(pages.values()))
    return first.get("title")


def _imageinfo_for_title(file_title: str) -> Optional[ReferenceMeta]:
    params = {
        "action": "query",
        "format": "json",
        "titles": file_title,
        "prop": "info|imageinfo",
        "inprop": "url",
        "iiprop": "url|mime|extmetadata",
    }
    url = WIKIMEDIA_API + "?" + urllib.parse.urlencode(params)
    data = _http_get_json(url)
    pages = (data.get("query") or {}).get("pages") or {}
    if not pages:
        return None
    first = next(iter(pages.values()))
    page_url = first.get("canonicalurl") or first.get("fullurl") or ""
    infos = first.get("imageinfo") or []
    if not infos:
        return None
    ii = infos[0]
    image_url = ii.get("url") or ""
    mime = (ii.get("mime") or "").lower()
    if not mime.startswith("image/"):
        return None
    title = first.get("title") or file_title

    meta = ii.get("extmetadata") or {}
    license_short = (meta.get("LicenseShortName") or {}).get("value") or ""
    artist = (meta.get("Artist") or {}).get("value") or ""
    source = (meta.get("ImageDescription") or {}).get("sourceurl") or ""
    # extmetadata fields are HTML; keep short, raw-ish.
    return ReferenceMeta(
        image_url=image_url,
        page_url=page_url,
        title=title,
        license_short=license_short,
        artist=artist,
        source=source,
    )


def get_reference_from_commons(category: str, gesture: str) -> Optional[ReferenceMeta]:
    key = f"{category}::{gesture}".lower()
    now = time.time()

    cached = _CACHE.get(key)
    if cached and (now - cached[0] < _TTL_SECONDS):
        return cached[1]

    result: Optional[ReferenceMeta] = None
    for term in _search_terms(category, gesture):
        try:
            # Try a few top file results for each query until we find an actual image.
            for _ in range(3):
                title = _commons_file_for_query(term)
                if not title:
                    break
                result = _imageinfo_for_title(title)
                if result and result.image_url:
                    break
                result = None
            if result and result.image_url:
                break
        except Exception:
            continue

    _CACHE[key] = (now, result)
    return result

