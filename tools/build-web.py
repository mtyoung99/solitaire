#!/usr/bin/env python3
"""Builds the web version (index.html at the repo root, served by GitHub Pages) from the
Android app's files in android/app/src/main/assets/www, so the two never drift apart.

The Android page loads its scripts and the Outfit font from files. The web page is one
self-contained file: scripts are inlined in the same order, the font comes from Google Fonts,
and the PWA bits (manifest, icons, theme colour, service worker) are added.

Run from anywhere:  python3 tools/build-web.py
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
WWW = ROOT / 'android/app/src/main/assets/www'

PWA_HEAD = '''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#1d6a4b" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f3527" media="(prefers-color-scheme: dark)">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
'''
SW = '<script>if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).catch(()=>{}))</script>\n'

html = (WWW / 'index.html').read_text()

# 1. local @font-face block -> PWA head + Google Fonts
fonts = re.search(r'<style>\s*@font-face.*?</style>\n', html, re.S)
assert fonts, 'font-face block not found'
html = html[:fonts.start()] + PWA_HEAD + html[fonts.end():]

# 2. <script src> run -> one inline script, then the service worker
srcs = list(re.finditer(r'<script src="([^"]+)"></script>\n', html))
assert srcs, 'no scripts found'
code = '\n'.join((WWW / m.group(1)).read_text().rstrip('\n') for m in srcs)
assert '</script' not in code.lower(), 'a script contains </script>'
html = html[:srcs[0].start()] + '<script>\n' + code + '\n</script>\n' + SW + html[srcs[-1].end():]

(ROOT / 'index.html').write_text(html)
print('index.html', len(html.encode()), 'bytes from', len(srcs), 'scripts')
