# Kurogane website

The download page of [Kurogane](https://github.com/PanDuroDev/Kurogane): https://pandurodev.github.io/kurogane-web/

- Same colours, menus, buttons, cards and icons as the app, in a dark and a light theme.
- English and Arabic.
- Three pages: home with the latest news and releases, screenshots, and downloads.
- The source code, the changelog, the releases and the issues can be read here too. They come from GitHub as the page opens, which allows each visitor 60 requests an hour.
- Every picture was taken in the app itself.
- The files and the list of releases are read from GitHub, so a new release shows by itself. `release.js` holds the last known ones for when GitHub doesn't answer.
- News is written by hand: add it at the top of `NEWS` in `text.js`.

Plain HTML, CSS and JavaScript: there is nothing to build. To try it, serve the folder, for example with `python -m http.server`, and open the address it prints. A push to `main` publishes it. First change every `v=` in `index.html`, so no browser mixes old files with new ones.

| File | What it holds |
| --- | --- |
| `text.js` | All words in both languages, the news and the list of pictures |
| `app.js` | The pages and the buttons |
| `github.js` | The pages read from GitHub |
| `release.js` | The download files |
| `privacy.html` | The privacy policy, whole in one file. Change its date when the text changes. Google's sign-in links to it |
| `stage.js` | The app's window on the home page, and which parts of its pictures can be pressed |
| `ui.js` | Small pieces every page uses |
| `style.css` | The look |
| `img/` | `d-*` are computer pictures, `p-*` phone pictures, `*-small` their lighter copies |

Icons are [MingCute](https://github.com/Richard9394/MingCute) (Apache-2.0). Covers, videos and music in the pictures belong to their owners.
