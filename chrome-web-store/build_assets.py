#!/usr/bin/env python3
"""Build exact Chrome Web Store icons and listing artwork from the project mark."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
STORE_ASSETS = ROOT / "chrome-web-store" / "assets"
STORE_ASSETS.mkdir(parents=True, exist_ok=True)

PAPER = "#f6f0e2"
PAPER_DEEP = "#eee3ce"
INK = "#171717"
MUTED = "#6f685d"
RED = "#f04438"
BLUE = "#1e43c5"
YELLOW = "#f5bd22"
GREEN = "#1d7148"

FONT_REGULAR = "/System/Library/Fonts/Supplemental/Arial.ttf"
FONT_BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
FONT_DISPLAY = "/System/Library/Fonts/Supplemental/Didot.ttc"


def font(size, bold=False, display=False):
    path = FONT_DISPLAY if display else (FONT_BOLD if bold else FONT_REGULAR)
    return ImageFont.truetype(path, size)


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def centered_text(draw, xy, value, text_font, fill):
    box = draw.textbbox((0, 0), value, font=text_font)
    draw.text((xy[0] - (box[2] - box[0]) / 2, xy[1] - (box[3] - box[1]) / 2), value, font=text_font, fill=fill)


def build_icons(mark):
    alpha_box = mark.getbbox()
    cropped = mark.crop(alpha_box)
    for size in (16, 32, 48, 128):
        canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        mark_size = max(1, round(size * 0.75))
        scaled = cropped.copy()
        scaled.thumbnail((mark_size, mark_size), Image.Resampling.LANCZOS)
        canvas.alpha_composite(scaled, ((size - scaled.width) // 2, (size - scaled.height) // 2))
        canvas.save(ASSETS / f"icon-{size}.png", optimize=True)


def paste_mark(canvas, mark, box):
    x, y, width, height = box
    item = mark.copy()
    item.thumbnail((width, height), Image.Resampling.LANCZOS)
    canvas.alpha_composite(item, (x + (width - item.width) // 2, y + (height - item.height) // 2))


def build_promo(mark):
    canvas = Image.new("RGBA", (440, 280), BLUE)
    draw = ImageDraw.Draw(canvas)
    draw.ellipse((-60, 136, 180, 376), fill=YELLOW)
    draw.polygon([(280, 0), (440, 0), (440, 160)], fill=RED)
    draw.rounded_rectangle((112, 32, 328, 248), radius=46, fill=PAPER)
    paste_mark(canvas, mark, (137, 57, 166, 166))
    canvas.convert("RGB").save(STORE_ASSETS / "promo-small-440x280.png", optimize=True)

    canvas = Image.new("RGBA", (1400, 560), BLUE)
    draw = ImageDraw.Draw(canvas)
    draw.ellipse((-170, 210, 340, 720), fill=YELLOW)
    draw.polygon([(1060, 0), (1400, 0), (1400, 340)], fill=RED)
    draw.rounded_rectangle((504, 60, 896, 452), radius=84, fill=PAPER)
    paste_mark(canvas, mark, (554, 110, 292, 292))
    canvas.convert("RGB").save(STORE_ASSETS / "promo-marquee-1400x560.png", optimize=True)


def draw_browser_scene(canvas):
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, 0, 1280, 800), fill="#0f1115")
    draw.rectangle((0, 0, 1280, 58), fill="#24262d")
    draw.ellipse((18, 20, 30, 32), fill="#ff5f57")
    draw.ellipse((38, 20, 50, 32), fill="#febc2e")
    draw.ellipse((58, 20, 70, 32), fill="#28c840")
    rounded(draw, (96, 12, 960, 46), 16, "#383b44")
    draw.text((122, 22), "instagram.com/direct/t/demo", font=font(14), fill="#d7d9df")

    draw.rectangle((0, 58, 292, 800), fill="#17191e")
    draw.text((34, 91), "Messages", font=font(23, bold=True), fill="#f4f4f5")
    for index in range(7):
        y = 150 + index * 82
        draw.ellipse((28, y, 76, y + 48), fill=(BLUE if index == 1 else "#454955"))
        draw.rounded_rectangle((92, y + 3, 230, y + 14), radius=5, fill="#5a5e68")
        draw.rounded_rectangle((92, y + 26, 260, y + 35), radius=4, fill="#343740")

    draw.rectangle((292, 58, 814, 800), fill="#101216")
    draw.rectangle((292, 58, 814, 125), fill="#181a20")
    draw.ellipse((318, 75, 362, 119), fill=BLUE)
    draw.text((378, 78), "Demo conversation", font=font(18, bold=True), fill="#f5f5f6")
    draw.text((378, 101), "@demo_account", font=font(12), fill="#a6a9b1")
    bubbles = [
        ("This is a sample conversation.", False),
        ("Only outgoing messages are counted.", True),
        ("No real account data is shown here.", False),
        ("Ready when you are.", True),
    ]
    y = 175
    for value, outgoing in bubbles:
        w = 312 if len(value) > 30 else 230
        x = 778 - w if outgoing else 328
        rounded(draw, (x, y, x + w, y + 46), 18, BLUE if outgoing else "#30333a")
        draw.text((x + 15, y + 14), value, font=font(14), fill="#ffffff")
        y += 95
    rounded(draw, (324, 732, 784, 778), 22, "#1c1f25", outline="#424650", width=2)
    draw.text((346, 747), "Message…", font=font(14), fill="#888d98")


def draw_brand(draw, mark, popup, panel_x, panel_y):
    paste_mark(popup, mark, (panel_x + 24, panel_y + 23, 85, 85))
    draw.text((panel_x + 110, panel_y + 24), "Unsend", font=font(34, display=True), fill=INK)
    draw.text((panel_x + 130, panel_y + 58), "this chat", font=font(31, display=True), fill=RED)
    draw.text((panel_x + 112, panel_y + 96), "OUTGOING MESSAGES ONLY", font=font(10, bold=True), fill=INK)


def draw_chat_card(draw, panel_x, y):
    rounded(draw, (panel_x + 24, y, panel_x + 418, y + 82), 8, PAPER, outline=INK, width=2)
    draw.ellipse((panel_x + 38, y + 19, panel_x + 82, y + 63), fill=BLUE)
    centered_text(draw, (panel_x + 60, y + 40), "D", font(17, bold=True), "white")
    draw.text((panel_x + 96, y + 13), "OPEN CONVERSATION", font=font(10, bold=True), fill=MUTED)
    draw.text((panel_x + 96, y + 33), "Demo conversation", font=font(16, bold=True), fill=INK)
    draw.text((panel_x + 96, y + 56), "@demo_account", font=font(12), fill=MUTED)
    draw.line((panel_x + 336, y + 12, panel_x + 336, y + 70), fill="#a8a093", width=1)
    draw.text((panel_x + 355, y + 35), "LOCKED", font=font(10, bold=True), fill=INK)


def build_screenshot(mark, progress=False):
    canvas = Image.new("RGB", (1280, 800), "#0f1115")
    draw_browser_scene(canvas)
    popup = canvas.convert("RGBA")
    draw = ImageDraw.Draw(popup)
    panel_x, panel_y, panel_w, panel_h = 814, 58, 466, 742
    draw.rectangle((panel_x, panel_y, panel_x + panel_w, panel_y + panel_h), fill=PAPER)
    draw_brand(draw, mark, popup, panel_x, panel_y)
    draw_chat_card(draw, panel_x, panel_y + 130)

    if progress:
        y = panel_y + 242
        draw.line((panel_x + 24, y, panel_x + 418, y), fill=INK, width=2)
        draw.text((panel_x + 24, y + 24), "Unsending messages…", font=font(20, bold=True), fill=INK)
        draw.text((panel_x + 24, y + 55), "Keep this Instagram tab open.", font=font(13), fill=MUTED)
        draw.text((panel_x + 368, y + 28), "45%", font=font(16, bold=True), fill=RED)
        draw.rectangle((panel_x + 24, y + 90, panel_x + 418, y + 104), fill=PAPER_DEEP, outline=INK, width=1)
        draw.rectangle((panel_x + 25, y + 91, panel_x + 202, y + 103), fill=RED)
        draw.line((panel_x + 24, y + 126, panel_x + 418, y + 126), fill=INK, width=2)
        centered_text(draw, (panel_x + 221, y + 194), "24  OF  53  UNSENT", font(25, bold=True), INK)
        rounded(draw, (panel_x + 24, y + 240, panel_x + 418, y + 294), 6, PAPER, outline=INK, width=2)
        centered_text(draw, (panel_x + 221, y + 267), "STOP", font(16, bold=True), INK)
    else:
        y = panel_y + 240
        centered_text(draw, (panel_x + 156, y + 74), "53", font(86, display=True), INK)
        draw.text((panel_x + 235, y + 43), "Messages", font=font(20, bold=True), fill=INK)
        draw.text((panel_x + 235, y + 70), "ready", font=font(25, display=True), fill=RED)
        rounded(draw, (panel_x + 24, y + 132, panel_x + 418, y + 184), 4, "#e9e2ca", outline="#9a9284", width=1)
        draw.rectangle((panel_x + 24, y + 132, panel_x + 29, y + 184), fill=BLUE)
        draw.text((panel_x + 40, y + 143), "Chrome briefly shows a debugging banner while Unsend runs.", font=font(11), fill=INK)
        draw.text((panel_x + 40, y + 160), "Access is released automatically.", font=font(11), fill=INK)
        draw.text((panel_x + 24, y + 211), "PACING", font=font(11, bold=True), fill=BLUE)
        rounded(draw, (panel_x + 100, y + 197, panel_x + 418, y + 238), 4, PAPER, outline=BLUE, width=2)
        draw.text((panel_x + 116, y + 210), "2 sec · recommended", font=font(14, bold=True), fill=BLUE)
        draw.rectangle((panel_x + 24, y + 260, panel_x + 42, y + 278), fill=YELLOW, outline=INK, width=1)
        draw.line((panel_x + 28, y + 268, panel_x + 34, y + 274), fill=INK, width=2)
        draw.line((panel_x + 34, y + 274, panel_x + 41, y + 264), fill=INK, width=2)
        draw.text((panel_x + 54, y + 261), "I understand this can’t be undone.", font=font(13), fill=INK)
        rounded(draw, (panel_x + 24, y + 301, panel_x + 418, y + 358), 6, INK)
        draw.rectangle((panel_x + 28, y + 305, panel_x + 422, y + 362), fill=RED)
        rounded(draw, (panel_x + 24, y + 301, panel_x + 418, y + 358), 6, INK)
        centered_text(draw, (panel_x + 221, y + 329), "UNSEND 53 MESSAGES", font(17, bold=True), PAPER)

    draw.text((panel_x + 130, panel_y + 718), "PRIVATE BY DESIGN · RUNS ONLY IN THIS TAB", font=font(9, bold=True), fill=MUTED)
    name = "screenshot-progress-1280x800.png" if progress else "screenshot-ready-1280x800.png"
    popup.convert("RGB").save(STORE_ASSETS / name, optimize=True)


def main():
    mark = Image.open(ASSETS / "brand-mark.png").convert("RGBA")
    build_icons(mark)
    build_promo(mark)
    build_screenshot(mark, progress=False)
    build_screenshot(mark, progress=True)


if __name__ == "__main__":
    main()
