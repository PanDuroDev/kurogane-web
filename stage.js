import { SCREENS } from "./text.js";
import { icon, t } from "./ui.js";

/**
 * The app's window on the home page. It is made of real pictures of the app,
 * and the parts of them that lead somewhere can be pressed.
 * Places are [goes to, left, top, width, height] in the picture's own size.
 */
const root = document.documentElement;

const SIDEBAR = [["home", 93], ["browse", 126], ["music", 159], ["schedule", 192], ["history", 261], ["favorites", 294], ["watchlist", 327], ["downloads", 360], ["settings", 868]]
  .map(([to, middle]) => [to, 10, middle - 16, 212, 32]);
const FIND = ["search", 655, 9, 440, 34];
const BAR = [["home", 82], ["browse", 195], ["music", 309], ["schedule", 423], ["favorites", 535]].map(([to, middle]) => [to, middle - 54, 1228, 108, 90]);

const DEVICES = {
  pc: {
    file: "d", size: [1440, 900], full: 2880, usual: [...SIDEBAR, FIND],
    own: {
      home: [["watch", 260, 550, 152, 228]],
      anime: [["home", 254, 66, 40, 40], ["watch", 284, 496, 357, 40]],
      music: [["nowplaying", 303, 823, 1065, 62]],
    },
    only: {
      watch: [["home", 34, 73, 38, 38], ["anime", 78, 66, 118, 24]],
      nowplaying: [["music", 17, 12, 40, 40]],
    },
  },
  phone: {
    file: "p", size: [618, 1338], full: 1236, usual: BAR,
    own: {
      home: [["watch", 27, 650, 192, 288]],
      music: [["nowplaying", 21, 241, 219, 273]],
    },
    only: {
      anime: [["home", 21, 15, 56, 56], ["watch", 51, 485, 516, 65]],
      watch: [["home", 33, 42, 60, 60], ["anime", 100, 34, 168, 32]],
      nowplaying: [["music", 27, 20, 58, 58]],
    },
  },
};

const small = matchMedia("(max-width: 860px)");
let device = small.matches ? "phone" : "pc";
let screen = "home";

const about = (id) => SCREENS.flatMap(([, all]) => all).find((one) => one.id === id)[root.lang];
const picture = (id) => `img/${DEVICES[device].file}-${id}`;

function places() {
  const { size: [width, height], usual, own, only } = DEVICES[device];
  return (only[screen] ?? [...usual, ...(own[screen] ?? [])]).filter(([to]) => to !== screen).map(([to, x, y, w, h]) =>
    `<button type="button" data-go="${to}" aria-label="${t("goTo")} ${about(to)[0]}" style="left:${(x / width) * 100}%;top:${(y / height) * 100}%;width:${(w / width) * 100}%;height:${(h / height) * 100}%"></button>`).join("");
}

function layer(id) {
  const { size: [width, height], full } = DEVICES[device];
  return `<img class="screen" src="${picture(id)}-small.webp" srcset="${picture(id)}-small.webp ${width}w, ${picture(id)}.webp ${full}w"
    sizes="${device === "pc" ? "(max-width: 860px) 92vw, 1190px" : "(max-width: 860px) 76vw, 330px"}" width="${width}" height="${height}" alt="" decoding="async">`;
}

const caption = () => `<b>${about(screen)[0]}</b> <span>${about(screen)[1]}</span>`;

export function stage() {
  const tab = (name) => `<button type="button" data-device="${name}" aria-pressed="${name === device}">${t(name === "pc" ? "computer" : "phone")}</button>`;
  return `<section class="stage is-${device}" id="stage" aria-label="${t("stage")}">
    <div class="window-wrap">
      <img class="glow" src="${picture(screen)}-small.webp" alt="" aria-hidden="true">
      <div class="window" dir="ltr">${layer(screen)}<div class="places is-new">${places()}</div></div>
    </div>
    <div class="stage-foot">
      <p class="stage-name" aria-live="polite">${caption()}</p>
      <div class="tabs" role="group" aria-label="${t("kind")}">${tab("pc")}${tab("phone")}</div>
    </div>
    <p class="stage-hint">${icon("play", 14)}${t("stageHint")}</p>
  </section>`;
}

/** Goes to another screen of the pictured app, once its picture is there. */
async function go(to) {
  const box = document.querySelector("#stage .window");
  screen = to;
  box.insertAdjacentHTML("beforeend", layer(to));
  const next = box.lastElementChild;
  next.classList.add("is-coming");
  await next.decode().catch(() => {});
  if (screen !== to || !next.isConnected) {
    next.remove();
    return;
  }
  const pressed = box.contains(document.activeElement);
  box.querySelector(".places").outerHTML = `<div class="places">${places()}</div>`;
  document.querySelector("#stage .glow").src = `${picture(to)}-small.webp`;
  document.querySelector("#stage .stage-name").innerHTML = caption();
  if (pressed) box.querySelector(".places button").focus({ preventScroll: true });
  next.classList.remove("is-coming");
  // The old picture stays under the new one until that has faded in.
  setTimeout(() => {
    for (const old of box.querySelectorAll(".screen:not(.is-coming)")) if (old !== next && old.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING) old.remove();
  }, 320);
}

function change(to) {
  device = to;
  // The phone has no picture of every screen.
  if (!SCREENS.flatMap(([, all]) => all).find(({ id }) => id === screen).phone) screen = "home";
  document.getElementById("stage").outerHTML = stage();
  document.querySelector(`[data-device="${to}"]`).focus({ preventScroll: true });
}

document.addEventListener("click", ({ target }) => {
  const button = target.closest?.("[data-go], [data-device]");
  if (!button) return;
  if (button.dataset.go) go(button.dataset.go);
  else change(button.dataset.device);
});
