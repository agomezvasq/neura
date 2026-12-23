# Neura

A concept for an operating system from the year 2127 that adapts to how you feel. It runs in the browser.

![The Neura desktop with the Now page open](docs/neura.jpg)

The wallpaper, the light in your house, the order of the news and the pace of the windows all follow your mood. Everything about the person in it is invented. Nothing measures you, and none of it is health advice.

## Run it

```sh
python3 -m http.server --directory site
```

Then open <http://localhost:8000> and tap the black screen. The page loads React and its fonts from the internet.

## Change it

Edit the files in `src/`, then rebuild `site/index.html`:

```sh
python3 build.py
```

This needs Python 3.12 or newer and no packages. The scripts in `site/` are used as they are, so changes to them need no build. Don't edit `site/index.html` by hand, because the next build replaces it.

## What is where

| Path | What it holds |
| --- | --- |
| `src/*.html` | Layout of each app: Neura, News, Music, Messages, About |
| `src/n_*.js` | What the apps do and say: moods, calendar, partner, breathing, house, news stories |
| `src/template.py`, `src/page.py`, `src/icons.py` | Turn the layouts and logic into one React page |
| `site/mind.js` | Mood orb, wallpaper, dreams, body and gut, drawn with WebGL and canvas |
| `site/house.js`, `site/house3d.js` | The house: light, warmth and scent, and its 3D view |
| `site/moon.js` | The Moon wallpaper and its settlements |
| `site/wake.js` | The black water you tap to wake it |
| `site/glide.js` | Scroll bars and tooltips |
| `site/keep.js` | Saving |

## Saving

On claude.ai, notes, events, messages and settings are saved to your account. Anywhere else, they stay in the browser you're using.

## Pictures

The Moon and Earth maps were resized and combined from texture files that ship with [globe.gl](https://github.com/vasturiano/globe.gl) and [three-globe](https://github.com/vasturiano/three-globe). They were identified by comparing the images, not from a record kept at the time.

| File | Made from | Original data |
| --- | --- | --- |
| `img/moon-map.jpg` | globe.gl, `lunar_surface.jpg` | NASA / Goddard Space Flight Center / Arizona State University, Lunar Reconnaissance Orbiter |
| `img/moon-relief.jpg` | globe.gl, `lunar_bumpmap.jpg` | Moon height map |
| `img/earth.jpg` | three-globe, `earth-blue-marble.jpg` | NASA, Blue Marble |
| `img/earth-sky.jpg` | three-globe, `clouds.png` and `earth-water.png`, plus a city lights layer whose source file is not confirmed | Cloud, water and city lights maps |

NASA does not endorse this project. The other pictures were generated for it.

---

<a href="https://claude.com"><img src="https://cdn.simpleicons.org/claudecode" width="18" height="18" align="absmiddle" alt="Claude Code"></a>&nbsp; Built with the help of Claude.
