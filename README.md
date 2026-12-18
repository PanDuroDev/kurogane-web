# Kurogane website

The download page of [Kurogane](https://github.com/PanDuroDev/Kurogane): https://pandurodev.github.io/kurogane-web/

- Same colours, sizes, buttons, cards, menus and icons as the app (its `src/styles`), in a dark and a light theme.
- English and Arabic.
- Four pages: Home, Screenshots, Download and Icons, plus the privacy policy. The source code, releases, changelog and issues are plain links to GitHub.
- GitHub is asked one thing only: the newest releases, once at most every 6 hours per visitor (kept in `localStorage`, asked again with its ETag). `release.js` holds the last known release for when GitHub doesn't answer.
- Every picture was taken in the app itself. The icons in `img/icons/` are copied from the app's `src-tauri/icons/`, and `icons.js` from its `src/lib/icons.ts`.

Plain HTML, CSS and JavaScript: there is nothing to build. To try it, serve the folder, for example with `python -m http.server`, and open the address it prints. A push to `main` publishes it. First change every `v=` in `index.html` (and the stylesheet's in `privacy.html`), so no browser mixes old files with new ones.

| File | What it holds |
| --- | --- |
| `text.js` | All words in both languages, the one-line summary of each release, the features and the list of pictures |
| `app.js` | The pages and the buttons |
| `release.js` | The releases and their files, and the one request to GitHub |
| `icons.js` | The app's interface icons |
| `privacy.html` | The privacy policy, whole in one file. Change its date when the text changes. Google's sign-in links to it |
| `ui.js` | Small pieces every page uses |
| `style.css` | The look |
| `mark.svg` | The app's opening animation |
| `img/` | `d-*` are computer pictures, `p-*` phone pictures, `*-small` their lighter copies; `icons/` the app's icons |

Icons are [MingCute](https://github.com/Richard9394/MingCute) (Apache-2.0). Covers, videos and music in the pictures belong to their owners.
