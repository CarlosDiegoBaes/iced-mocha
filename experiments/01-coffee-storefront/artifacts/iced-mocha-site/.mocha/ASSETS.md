# ASSETS

## Tools checked
- Hugging Face: **not available** (no credentials in the environment, no `.mcp.json`, no connector).
- Blender MCP: **not available when assets were made**. A Blender connector on the user's own computer appeared during final testing; it was not used. Used instead: Blender 5.3.1 as a Python module (`bpy` from PyPI, free), scripted and rendered with Cycles on the CPU. These are original 3D renders made by code, **not photographs and not AI-generated images**.
- FFmpeg: used only for contact sheets. No video or audio is needed.
- A Canva connector exists but needs an account, so it was not used.

## Provenance and rights
All models, materials, lights and labels are original: `assets-src/scene.py`, `labels.py`, `labels.html`, `coffees.json`. Pipeline: `render_all.sh`, then `export.py`. Cost $0.
Fonts: Anybody and Hanken Grotesk, SIL Open Font License 1.1 (`public/fonts/OFL.txt`).

## Purpose
| Asset | Use | Alt text |
|---|---|---|
| bowl-* (8) | Taste table; coffee colour follows the roast | empty, the label carries it |
| spoon | Draggable marker | empty, decorative |
| tin-* (8) | Product image; label type width equals loudness | described on the product page, empty in lists beside the name |
| beans | Roasting stages | described |
| pile | Footer band | empty, decorative |

## Review
| Draft | Verdict |
|---|---|
| Bowls 1 | Rejected: thin rim, shadow cut off by the frame |
| Spoon 1 | Rejected: flat grey, nothing to reflect. Gave it striped soft-box surroundings |
| Bowls 2 | Rejected: coffee read as tomato soup, shadow near black |
| Spoon 2 | Rejected: pointed down, so rotating it on the page would have contradicted the shadows. Re-rendered at its final angle |
| Bowls 3, spoon 3, tins, beans, pile | Approved |

Order note: tins, beans and a test pile were approved before application code. The third bowls, third spoon and final pile finished rendering **while** code was being written, which bends this stage's "before production code" rule.

## Limits
The tins show an invented product. Beans are idealised and smoother than real ones. No people, farm or roastery images: inventing them would mislead.

## Files
| Path | Pixels | Size |
|---|---|---|
| public/img/beans-s.webp | 900x144 | 26 KB |
| public/img/beans.webp | 1800x288 | 63 KB |
| public/img/bowl-brass-s.webp | 260x260 | 9 KB |
| public/img/bowl-brass.webp | 440x440 | 17 KB |
| public/img/bowl-chime-s.webp | 260x260 | 9 KB |
| public/img/bowl-chime.webp | 440x440 | 17 KB |
| public/img/bowl-doorbell-s.webp | 260x260 | 9 KB |
| public/img/bowl-doorbell.webp | 440x440 | 17 KB |
| public/img/bowl-hum-s.webp | 260x260 | 9 KB |
| public/img/bowl-hum.webp | 440x440 | 17 KB |
| public/img/bowl-hush-s.webp | 260x260 | 9 KB |
| public/img/bowl-hush.webp | 440x440 | 17 KB |
| public/img/bowl-murmur-s.webp | 260x260 | 9 KB |
| public/img/bowl-murmur.webp | 440x440 | 17 KB |
| public/img/bowl-racket-s.webp | 260x260 | 9 KB |
| public/img/bowl-racket.webp | 440x440 | 17 KB |
| public/img/bowl-whistle-s.webp | 260x260 | 9 KB |
| public/img/bowl-whistle.webp | 440x440 | 17 KB |
| public/img/pile-s.webp | 900x378 | 66 KB |
| public/img/pile.webp | 1800x756 | 165 KB |
| public/img/spoon.webp | 800x800 | 32 KB |
| public/img/tin-brass-s.webp | 480x576 | 18 KB |
| public/img/tin-brass.webp | 1000x1200 | 46 KB |
| public/img/tin-chime-s.webp | 480x576 | 18 KB |
| public/img/tin-chime.webp | 1000x1200 | 40 KB |
| public/img/tin-doorbell-s.webp | 480x576 | 18 KB |
| public/img/tin-doorbell.webp | 1000x1200 | 46 KB |
| public/img/tin-hum-s.webp | 480x576 | 18 KB |
| public/img/tin-hum.webp | 1000x1200 | 45 KB |
| public/img/tin-hush-s.webp | 480x576 | 15 KB |
| public/img/tin-hush.webp | 1000x1200 | 35 KB |
| public/img/tin-murmur-s.webp | 480x576 | 16 KB |
| public/img/tin-murmur.webp | 1000x1200 | 37 KB |
| public/img/tin-racket-s.webp | 480x576 | 18 KB |
| public/img/tin-racket.webp | 1000x1200 | 46 KB |
| public/img/tin-whistle-s.webp | 480x576 | 16 KB |
| public/img/tin-whistle.webp | 1000x1200 | 36 KB |
