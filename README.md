# Rahmath Nisha G — Portfolio

An interactive portfolio that behaves like an operating system, adapting to the device it's opened on:

- **Desktop (≥ 1024px wide):** a desktop OS with a menu bar, widgets, draggable and resizable windows, a magnifying dock, `Ctrl/⌘ + K` search, and light/dark themes.
- **Phones & tablets:** a phone home screen with widgets, swipeable pages (apps → projects), a dock with quick-contact apps, full-screen apps that zoom open from their icon, and real browser history, so the phone's Back gesture works.

Every section can be linked directly, e.g. `index.html#/projects/ubill`.

Built with plain HTML, CSS and JavaScript: no framework and no build step.

## Run locally

Open `index.html` in a browser, or use VS Code Live Server (port 5501 is preconfigured).

## Edit content

All text lives in **`js/data.js`**: profile, experience, projects, skills and education. Both the desktop and mobile views read from it.

- **Project screenshots:** put images in `assets/screenshots/` and list them in that project's `screenshots` array. Projects without screenshots show a styled device mock-up.
- **Résumé:** `assets/resume/G Rahmath Nisha - Software Developer.pdf`. If you rename or replace the file, update `profile.resume` in `js/data.js` (and the `<noscript>` link in `index.html`) to match, or the download will break.
- **"Open to work" badge:** set `profile.available` to `false` to hide it.

## Structure

| File | Purpose |
|---|---|
| `js/data.js` | All portfolio content |
| `js/core.js` | Theme, routing helpers, search index, toasts |
| `js/apps.js` | The apps (About, Projects, …), shared by both shells |
| `js/terminal.js` | Interactive terminal app |
| `js/desktop.js` | Desktop shell: windows, dock, menus, search |
| `js/mobile.js` | Phone/tablet shell: home screen, navigation, gestures |
| `js/main.js` | Picks the shell for the screen size and switches live |
| `css/base.css` | Theme tokens, wallpapers, app icons |
| `css/content.css` | App content (uses container queries) |
| `css/mobile.css`, `css/desktop.css` | Shell styles |

## Deploy (GitHub Pages)

Repository **Settings → Pages → Deploy from branch → `main` / root**. After it's live, change `og:image` in `index.html` to the absolute URL of your photo so link previews work on LinkedIn and WhatsApp.
