#!/usr/bin/env python3
"""
Makes the web-sized copies the page actually downloads.

Your originals stay exactly as they are: this only adds smaller files next to
them, under images/web/, and the page asks the browser for the smallest one
that still looks sharp on that screen. Clicking a photo in the lightbox still
opens the full-resolution original.

    images/highlights/1000050170.jpg          the original, untouched (7 MB)
    images/web/highlights/1000050170-900.jpg  phone-sized copy   (~150 KB)
    images/web/highlights/1000050170-1600.jpg laptop-sized copy  (~500 KB)

Run it after adding photos, or let the GitHub Action do it on push:

    python make_web_photos.py                  everything
    python make_web_photos.py images/highlights  just that folder
"""
import os
import shutil
import sys

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow is needed:  pip install pillow")

WIDTHS = (900, 1600)      # long edge, in pixels
QUALITY = 84
EXTS = (".jpg", ".jpeg", ".png", ".webp")
SOURCE_DIRS = ("images/highlights", "images/uploads", "images/uploads/LovelyJoy", "images/old-site")
# Only these hand-picked photos are shown on the site. The other full-size files
# in the folder stay untouched.
PICKS = {
    "images/uploads/LovelyJoy": {
        "JOY_IMG_0959.jpg", "JOY_IMG_0937.jpg", "JOY_IMG_0961.jpg", "JOY_IMG_0970.jpg", "JOY_IMG_1015.jpg",
        "JOY_IMG_1034.jpg", "JOY_IMG_0859.jpg", "JOY_IMG_0875.jpg",
    },
}
SKIP = ("images/web",)


def variant_path(src, width):
    """images/highlights/x.jpg -> images/web/highlights/x-1600.jpg"""
    rel = os.path.relpath(src, ".").replace(os.sep, "/")
    stem, ext = os.path.splitext(rel)
    return "images/web/%s-%d%s" % (stem[len("images/"):], width, ext.lower())


def wanted(path):
    rel = path.replace(os.sep, "/")
    return rel.startswith("images/") and not rel.startswith(SKIP) and os.path.splitext(rel)[1].lower() in EXTS


def sources(only=None):
    if only:
        dirs = [only]
    else:
        dirs = SOURCE_DIRS
    out = []
    for d in dirs:
        if not os.path.isdir(d):
            continue
        picks = PICKS.get(d.replace(os.sep, "/").rstrip("/"))
        for name in sorted(os.listdir(d)):
            full = os.path.join(d, name)
            if os.path.isfile(full) and wanted(full) and (picks is None or name in picks):
                out.append(full)
    return out


def make(src):
    """Write the sizes that are actually smaller than the original. Returns bytes saved."""
    written, saved = [], 0
    try:
        stamp = os.path.getmtime(src)
    except OSError:
        return written, saved
    with Image.open(src) as opened:
        img = ImageOps.exif_transpose(opened)
        longest = max(img.size)
        if img.mode not in ("RGB", "L"):
            img = img.convert("RGB")
        for width in WIDTHS:
            dest = variant_path(src, width)
            try:
                if os.path.exists(dest) and os.path.getmtime(dest) >= stamp:
                    continue                  # up to date
            except OSError:
                pass
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            if longest <= width:
                # Already this small: keep the exact pixels, just give it the name
                # the page asks for, so no request ever 404s.
                shutil.copy2(src, dest)
                written.append(dest)
                continue
            copy = img.copy()
            copy.thumbnail((width, width), Image.LANCZOS)
            kwargs = dict(optimize=True, progressive=True, quality=QUALITY)
            if dest.lower().endswith(".png"):
                copy.save(dest, "PNG", optimize=True)
            elif dest.lower().endswith(".webp"):
                copy.save(dest, "WEBP", quality=QUALITY, method=5)
            else:
                copy.save(dest, "JPEG", **kwargs)
            written.append(dest)
            saved += max(os.path.getsize(src) - os.path.getsize(dest), 0)
    return written, saved


def main():
    only = sys.argv[1] if len(sys.argv) > 1 else None
    files = sources(only)
    if not files:
        print("No photos found. Run this from the folder that contains images/.")
        return
    total, saved = 0, 0
    for src in files:
        made, gained = make(src)
        total += len(made)
        saved += max(gained, 0)
        if made:
            print("  %-46s %s" % (src, ", ".join(os.path.basename(m) for m in made)))
    print("\n%d web copy(ies) written for %d photo(s). Lightbox still uses the originals." % (total, len(files)))
    if saved:
        print("About %.1f MB less to download per full visit." % (saved / 1e6))


if __name__ == "__main__":
    main()
