# Kurogane website

The download page of [Kurogane](https://github.com/PanDuroDev/Kurogane): https://pandurodev.github.io/kurogane-web/

- Same colours, menus, buttons, cards and icons as the app, in a dark and a light theme.
- English and Arabic.
- Every picture was taken in the app itself.
- The files offered are always those of the newest release, read from GitHub. `release.js` holds the last known ones for when GitHub doesn't answer.

Plain HTML, CSS and JavaScript: there is nothing to build. To try it, serve the folder, for example with `python -m http.server`, and open the address it prints. A push to `main` publishes it.

| File | What it holds |
| --- | --- |
| `text.js` | All words in both languages, and the list of app pages |
| `app.js` | The views and the buttons |
| `release.js` | The download files |
| `style.css` | The look |
| `img/` | `d-*` are computer pictures, `p-*` phone pictures, `*-small` their lighter copies |

Icons are [MingCute](https://github.com/Richard9394/MingCute) (Apache-2.0). Covers, videos and music in the pictures belong to their owners.
