#!/usr/bin/env python3
"""Builds the site's pages from src/*.html.

Each source file starts with a JSON comment holding the page's metadata:
    <!--{"title": "...", "description": "...", "nav": "businesses", "scripts": ["builder.js"]}-->
followed by the page's <main> content. This script wraps it in the shared
head, header and footer and writes the finished page to the repo root.

Run:  python3 build.py
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
ASSET_VERSION = "5"  # bump when site.css or a script changes, to bust caches

NAV = [
    ("features", "features.html", "Features"),
    ("businesses", "businesses.html", "Small businesses"),
    ("startups", "startups.html", "Startups"),
    ("advisors", "advisors.html", "Advisors"),
    ("seats", "seats.html", "Open seats"),
    ("pricing", "pricing.html", "Pricing"),
    ("resources", "resources.html", "Resources"),
]

LOGO = (
    '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">'
    '<rect x="1" y="1" width="24" height="24" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/>'
    '<circle cx="8" cy="9" r="2.2" fill="currentColor"/><circle cx="13" cy="9" r="2.2" fill="currentColor"/>'
    '<circle cx="18" cy="9" r="2.2" fill="none" stroke="var(--accent)" stroke-width="1.5"/>'
    '<rect x="5" y="15" width="16" height="5" rx="1" fill="currentColor"/></svg>'
)

HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{description}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#13221C">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Public+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="assets/site.css?v={v}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
"""

HEADER = """<header class="site">
  <div class="wrap nav">
    <a class="brand" href="index.html" aria-label="BoardPositions.com home">{logo}<span>BoardPositions<span class="dom">.com</span></span></a>
    <ul class="nav-links" id="nav-links">{links}</ul>
    <div class="nav-cta">
      <a class="btn small" href="businesses.html#build">Build your board</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav-links">Menu</button>
    </div>
  </div>
</header>
"""

FOOTER = """<footer class="site">
  <div class="wrap">
    <div class="foot">
      <div>
        <a class="brand" href="index.html">{logo}<span>BoardPositions<span class="dom">.com</span></span></a>
        <p style="margin-top:12px;max-width:34ch">Advisory boards for companies too small for a board of directors. Starting in Atlanta.</p>
      </div>
      <div><h4>For companies</h4><ul>
        <li><a href="businesses.html">Small businesses</a></li>
        <li><a href="startups.html">Startups</a></li>
        <li><a href="businesses.html#decision-room">Decision room</a></li>
        <li><a href="pricing.html">Pricing</a></li>
      </ul></div>
      <div><h4>For advisors</h4><ul>
        <li><a href="advisors.html">Become an advisor</a></li>
        <li><a href="seats.html">Open seats</a></li>
        <li><a href="advisors.html#course">First-time advisor guide</a></li>
      </ul></div>
      <div><h4>Company</h4><ul>
        <li><a href="features.html">All features</a></li>
        <li><a href="partners.html">Partners</a></li>
        <li><a href="resources.html">Resources</a></li>
        <li><a href="index.html#trust">Our promises</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom">
      <span>&copy; <span id="year">2026</span> BoardPositions.com</span>
      <span>Advisory boards give advice. They are not boards of directors and carry no fiduciary duty.</span>
    </div>
  </div>
</footer>
"""

TAIL = """<script src="assets/site.js?v={v}" defer></script>
{scripts}</body>
</html>
"""


def build_page(src: pathlib.Path) -> str:
    text = src.read_text()
    m = re.match(r"\s*<!--(\{.*?\})-->\s*", text, re.S)
    if not m:
        raise SystemExit(f"{src.name}: missing JSON metadata comment")
    meta = json.loads(m.group(1))
    body = text[m.end():]
    nav = meta.get("nav")
    current = ' aria-current="page"'
    links = "".join(
        f'<li><a href="{href}"{current if key == nav else ""}>{label}</a></li>'
        for key, href, label in NAV
    )
    scripts = "".join(
        f'<script src="assets/{s}?v={ASSET_VERSION}" defer></script>\n' for s in meta.get("scripts", [])
    )
    return (
        HEAD.format(title=meta["title"], description=meta["description"], v=ASSET_VERSION)
        + HEADER.format(logo=LOGO, links=links)
        + body.rstrip() + "\n"
        + FOOTER.format(logo=LOGO)
        + TAIL.format(v=ASSET_VERSION, scripts=scripts)
    )


def main():
    for src in sorted(SRC.glob("*.html")):
        out = ROOT / src.name
        out.write_text(build_page(src))
        print("built", out.name)


if __name__ == "__main__":
    main()
