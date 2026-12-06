#!/usr/bin/env python3
"""
json.js থেকে সব লিঙ্ক পড়ে, প্রতিটা ওয়েবসাইটের স্ক্রিনশট নিয়ে
assets/shots/ ফোল্ডারে WebP হিসেবে সেভ করে।

ব্যবহার:
    python make_shots.py            # শুধু নতুন (ছবি নেই এমন) লিঙ্কগুলোর জন্য
    python make_shots.py --force    # সবগুলোর ছবি নতুন করে তৈরি
    python make_shots.py --url https://example.com   # শুধু একটা লিঙ্ক

প্রথমবার ইনস্টল:
    pip install playwright pillow
    playwright install chromium
"""
import argparse, io, re, sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout

# ---------------- সেটিংস ----------------
BASE = Path(__file__).parent
JSON_FILE = BASE / "json.js"
OUT_DIR = BASE / "assets" / "shots"

VIEW_W, VIEW_H = 1280, 880      # ব্রাউজার উইন্ডো (কার্ডের 16:11 অনুপাতের সাথে মেলানো)
OUT_W = 800                     # সেভ করা ছবির প্রস্থ (px)
WEBP_QUALITY = 80               # ৭০-৮৫ ভালো; কমালে সাইজ কমে
SETTLE_MS = 2000                # লোডের পর অ্যানিমেশন/স্লাইডার থামার জন্য অপেক্ষা
NAV_TIMEOUT_MS = 45000          # একটা সাইটের জন্য সর্বোচ্চ অপেক্ষা
# -----------------------------------------


def slugify(url: str) -> str:
    """script.js-এর slugify-র সাথে হুবহু একই নিয়ম — বদলাবেন না।"""
    s = url.strip().lower()
    s = re.sub(r"^https?://", "", s)
    s = re.sub(r"^www\.", "", s)
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")


def read_links() -> list[str]:
    text = JSON_FILE.read_text(encoding="utf-8")
    # // দিয়ে শুরু হওয়া কমেন্ট লাইন বাদ
    text = "\n".join(l for l in text.splitlines() if not l.strip().startswith("//"))
    links = re.findall(r'link\s*:\s*["\']([^"\']+)["\']', text)
    seen, out = set(), []
    for l in links:
        if l not in seen:
            seen.add(l)
            out.append(l)
    return out


def shoot(page, url: str) -> bytes:
    try:
        page.goto(url, wait_until="networkidle", timeout=NAV_TIMEOUT_MS)
    except PWTimeout:
        # networkidle না এলেও যতটুকু লোড হয়েছে সেটাই নেব
        pass
    page.wait_for_timeout(SETTLE_MS)
    return page.screenshot(type="png", full_page=False)


def to_webp(png: bytes) -> bytes:
    img = Image.open(io.BytesIO(png)).convert("RGB")
    h = round(img.height * OUT_W / img.width)
    img = img.resize((OUT_W, h), Image.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, "WEBP", quality=WEBP_QUALITY, method=6)
    return buf.getvalue()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="আগের ছবি থাকলেও নতুন করে নাও")
    ap.add_argument("--url", help="শুধু এই একটা লিঙ্কের ছবি নাও")
    args = ap.parse_args()

    links = [args.url] if args.url else read_links()
    if not links:
        sys.exit("json.js-এ কোনো লিঙ্ক পাওয়া যায়নি।")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    todo = [l for l in links if args.force or not (OUT_DIR / f"{slugify(l)}.webp").exists()]
    print(f"মোট লিঙ্ক: {len(links)} | এখন তৈরি হবে: {len(todo)}")
    if not todo:
        print("সব ছবি আগে থেকেই আছে। (নতুন করে নিতে --force দিন)")
        return

    ok, failed = 0, []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(
            viewport={"width": VIEW_W, "height": VIEW_H},
            device_scale_factor=1,
            ignore_https_errors=True,
        )
        page = ctx.new_page()
        for i, url in enumerate(todo, 1):
            name = f"{slugify(url)}.webp"
            print(f"[{i}/{len(todo)}] {url} ...", end=" ", flush=True)
            try:
                data = to_webp(shoot(page, url))
                (OUT_DIR / name).write_bytes(data)
                print(f"ঠিক আছে ({len(data)//1024} KB) → assets/shots/{name}")
                ok += 1
            except Exception as e:
                print(f"ব্যর্থ ({type(e).__name__})")
                failed.append(url)
        browser.close()

    print(f"\nসম্পন্ন: {ok} টি তৈরি হয়েছে।")
    if failed:
        print("এই লিঙ্কগুলো ব্যর্থ হয়েছে (লিঙ্ক ঠিক আছে কিনা দেখে আবার চালান):")
        for u in failed:
            print("  -", u)


if __name__ == "__main__":
    main()