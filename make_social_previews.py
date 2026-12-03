"""
Makes the link-preview pictures (1200x630) shown when the site link is shared on
Instagram, Facebook, Discord, etc. Writes og-home.jpg, og-about.jpg,
og-projects.jpg and og-events.jpg into <website>/images.

One card per page: same glass system, its own headline and its own photo. The
About card uses the transparent portrait (images/profile.png) instead of a print.

Needs Pillow (pip install pillow). The real typefaces live in tools/fonts/; if they
are missing the script falls back to fonts that ship with Windows.
Usage: python make_social_previews.py ["C:\\path\\to\\website"]
"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

DEFAULT_ROOT = r"C:\Users\Mary Grace\Documents\GitHub\shotbyjhake"
W, H = 1200, 630

RED, VIOLET, ROSE, LILAC = (237, 32, 36), (124, 58, 237), (255, 92, 138), (167, 139, 250)
MAGENTA, INK, MUTED = (214, 36, 159), (43, 22, 70), (106, 87, 132)
CHIPS = [("Portrait", RED), ("Event", VIOLET), ("Street", (192, 32, 127))]

# shape: "print" is the tilted white photo print, "circle" is the cut-out portrait
PAGES = {
    "home": {
        "eyebrow": "Portrait · Event · Street",
        "title": "Jhake\nTogonon",
        "sub": "Capturing moments. Telling stories.",
        "photo": "images/highlights/1000050170.jpg",
        "shape": "print", "size": (330, 430), "angle": -5, "focus": (0.52, 0.34),
    },
    "about": {
        "eyebrow": "About me",
        "title": "Self-taught,\nshooting often",
        "sub": "Freelancing while I study, one shoot at a time.",
        "photo": "images/profile.png",
        "shape": "circle", "diameter": 386,
    },
    "projects": {
        "eyebrow": "Projects",
        "title": "The work",
        "sub": "Shoots and productions I have been part of.",
        "photo": "images/old-site/home-29.jpg",
        "shape": "print", "size": (430, 330), "angle": 4, "focus": (0.60, 0.45),
    },
    "events": {
        "eyebrow": "Events",
        "title": "In the room",
        "sub": "Workshops and events I have shot or joined.",
        "photo": "images/uploads/1000049926.png",
        "shape": "print", "size": (430, 330), "angle": -4, "focus": (0.5, 0.46),
    },
}

FONT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tools", "fonts")
BOLD_PATHS = [os.path.join(FONT_DIR, "BricolageGrotesque.ttf"),
              r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
TEXT_PATHS = [os.path.join(FONT_DIR, "Figtree.ttf"),
              r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\arial.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]


def font(paths, size, weight=None):
    for p in paths:
        if not os.path.exists(p):
            continue
        f = ImageFont.truetype(p, size)
        if weight is not None:
            try:
                axes = [a["default"] for a in f.get_variation_axes()]
                # Bricolage is ordered optical size, weight, width; Figtree is weight only
                axes[0 if len(axes) == 1 else 1] = weight
                f.set_variation_by_axes(axes)
            except Exception:
                pass
        return f
    return ImageFont.load_default()


def background():
    bg = Image.new("RGB", (W, H), (253, 243, 248))
    d = ImageDraw.Draw(bg)
    top, bottom = (255, 247, 249), (238, 230, 255)
    for y in range(H):
        t = y / (H - 1)
        d.line([(0, y), (W, y)], fill=tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    blobs = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(blobs)
    for cx, cy, r, c, a in ((70, 20, 330, RED, 130), (1130, 40, 360, VIOLET, 120),
                            (1010, 640, 320, ROSE, 110), (30, 620, 340, LILAC, 140),
                            (600, 700, 260, MAGENTA, 60)):
        bd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=c + (a,))
    out = Image.alpha_composite(bg.convert("RGBA"), blobs.filter(ImageFilter.GaussianBlur(110)))
    # a whisper of grain keeps the gradients from banding in compressed previews
    noise = Image.effect_noise((W, H), 22).convert("L")
    speckle = Image.new("RGBA", (W, H), (255, 255, 255, 0))
    speckle.putalpha(noise.point(lambda v: max(0, v - 150) // 10))
    return Image.alpha_composite(out, speckle)


def glass(base, box, radius, tint=92):
    x0, y0, x1, y1 = box
    shadow = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((x0, y0 + 18, x1, y1 + 18), radius, fill=VIOLET + (80,))
    base = Image.alpha_composite(base, shadow.filter(ImageFilter.GaussianBlur(34)))
    mask = Image.new("L", base.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle(box, radius, fill=255)
    frosted = base.crop(box).filter(ImageFilter.GaussianBlur(26))
    layer = Image.new("RGBA", base.size)
    layer.paste(frosted, box[:2])
    base = Image.composite(layer, base, mask)
    veil = Image.new("RGBA", base.size, (0, 0, 0, 0))
    vd = ImageDraw.Draw(veil)
    vd.rounded_rectangle(box, radius, fill=(255, 255, 255, tint), outline=(255, 255, 255, 225), width=2)
    return Image.alpha_composite(base, veil)


def gradient_text(img, xy, text, f, spacing=-16):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).multiline_text(xy, text, font=f, fill=255, spacing=spacing)
    bb = mask.getbbox()
    if not bb:
        return img, (xy[0], xy[1], xy[0], xy[1])
    grad = Image.new("RGBA", img.size)
    gp = grad.load()
    x0, x1 = bb[0], bb[2]
    for x in range(x0, x1 + 1):
        t = (x - x0) / max(1, x1 - x0)
        c = tuple(round(RED[i] * (1 - t) + VIOLET[i] * t) for i in range(3))
        c = tuple(round(c[i] * .82 + MAGENTA[i] * .18 * (1 - abs(2 * t - 1))) for i in range(3))
        for y in range(bb[1], bb[3] + 1):
            gp[x, y] = c + (255,)
    out = Image.new("RGBA", img.size)
    out.paste(grad, mask=mask)
    return Image.alpha_composite(img, out), bb


def tracked(d, xy, text, f, fill, tracking=2.4):
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=f, fill=fill)
        x += d.textlength(ch, font=f) + tracking
    return x


def wrap(d, text, f, maxw):
    lines, cur = [], ""
    for word in text.split():
        trial = (cur + " " + word).strip()
        if d.textlength(trial, font=f) <= maxw or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    return lines + [cur]


def fitted(path, root, size, focus=(.5, .5)):
    im = ImageOps.exif_transpose(Image.open(os.path.join(root, path))).convert("RGB")
    tw, th = size
    scale = max(tw / im.width, th / im.height)
    im = im.resize((max(tw, round(im.width * scale)), max(th, round(im.height * scale))), Image.LANCZOS)
    left = round((im.width - tw) * focus[0])
    top = round((im.height - th) * focus[1])
    return im.crop((left, top, left + tw, top + th))


def print_card(base, root, path, center, size, angle, focus, pad=13):
    w, h = size
    paper = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    pd = ImageDraw.Draw(paper)
    pd.rounded_rectangle((0, 0, paper.width - 1, paper.height - 1), 30, fill=(255, 255, 255, 242))
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), 20, fill=255)
    paper.paste(fitted(path, root, size, focus), (pad, pad), mask)
    paper = paper.rotate(angle, resample=Image.BICUBIC, expand=True)

    margin = 130
    shadow = Image.new("RGBA", (paper.width + 2 * margin, paper.height + 2 * margin), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        (margin, margin, margin + paper.width, margin + paper.height), 34, fill=VIOLET + (150,))
    shadow = shadow.rotate(angle, resample=Image.BICUBIC, expand=True).filter(ImageFilter.GaussianBlur(30))
    base.alpha_composite(shadow, (center[0] - shadow.width // 2, center[1] - shadow.height // 2 + 20))
    base.alpha_composite(paper, (center[0] - paper.width // 2, center[1] - paper.height // 2))
    return base


def circle_card(base, root, path, center, diameter):
    r = diameter // 2
    halo = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(halo).ellipse((center[0] - r - 30, center[1] - r - 30,
                                  center[0] + r + 30, center[1] + r + 30), fill=VIOLET + (110,))
    base = Image.alpha_composite(base, halo.filter(ImageFilter.GaussianBlur(34)))
    person = Image.open(os.path.join(root, path)).convert("RGBA").resize((diameter, diameter), Image.LANCZOS)
    base.alpha_composite(person, (center[0] - r, center[1] - r))
    return base


def make(root, key):
    cfg = PAGES[key]
    img = glass(background(), (44, 44, W - 44, H - 44), 46)

    logo = Image.open(os.path.join(root, "images", "logo.png")).convert("RGBA")
    lh = 52
    logo = logo.resize((round(logo.width * lh / logo.height), lh), Image.LANCZOS)
    img.alpha_composite(logo, (96, 78))

    d = ImageDraw.Draw(img)
    eye = font(TEXT_PATHS, 20, 700)
    tracked(d, (98, 158), cfg["eyebrow"].upper(), eye, MUTED + (255,), tracking=3.2)

    rule = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rule)
    for x in range(58):
        t = x / 57
        c = tuple(round(RED[i] * (1 - t) + MAGENTA[i] * t) for i in range(3))
        rd.rectangle((98 + x, 196, 98 + x, 201), fill=c + (255,))
    img = Image.alpha_composite(img, rule)
    d = ImageDraw.Draw(img)

    two = "\n" in cfg["title"]
    size = 84 if two else 112
    while True:
        f = font(BOLD_PATHS, size, 800)
        widest = max(d.textlength(line, font=f) for line in cfg["title"].split("\n"))
        if widest <= 520 or size <= 60:
            break
        size -= 4
    img, bb = gradient_text(img, (94, 220), cfg["title"], f, spacing=-6 if two else 0)
    d = ImageDraw.Draw(img)

    sf = font(TEXT_PATHS, 27, 500)
    y = bb[3] + 26
    for line in wrap(d, cfg["sub"], sf, 470):
        d.text((98, y), line, font=sf, fill=(58, 36, 84))
        y += 38

    cf = font(TEXT_PATHS, 23, 700)
    x, cy = 98, H - 44 - 92
    chip = Image.new("RGBA", img.size, (0, 0, 0, 0))
    cd = ImageDraw.Draw(chip)
    spots = []
    for label, col in CHIPS:
        tw = cd.textlength(label, font=cf)
        cd.rounded_rectangle((x, cy, x + tw + 40, cy + 46), 23, fill=(255, 255, 255, 220),
                             outline=(255, 255, 255, 255), width=2)
        spots.append((x + 20, cy + 9, label, col))
        x += tw + 40 + 12
    img = Image.alpha_composite(img, chip)
    d = ImageDraw.Draw(img)
    for cxp, cyp, label, col in spots:
        d.text((cxp, cyp), label, font=cf, fill=col)

    if cfg["shape"] == "circle":
        img = circle_card(img, root, cfg["photo"], (866, 300), cfg["diameter"])
    else:
        img = print_card(img, root, cfg["photo"], (872, 300), cfg["size"], cfg["angle"], cfg["focus"])
    return img.convert("RGB")


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_ROOT
    if not os.path.exists(os.path.join(root, "images")):
        root = input("Website folder: ").strip().strip('"')
    for key in PAGES:
        out = os.path.join(root, "images", "og-%s.jpg" % key)
        make(root, key).save(out, "JPEG", quality=88, optimize=True, progressive=True)
        print("saved", out)


if __name__ == "__main__":
    main()
