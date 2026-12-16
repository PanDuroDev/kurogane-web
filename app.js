import { fillRemote, pressRemote, REMOTE, remoteFrame } from "./github.js";
import { latest, loadReleases, release, visitorSystem } from "./release.js";
import { NEWS, SCREENS } from "./text.js";
import { day, icon, megabytes, t } from "./ui.js";

const root = document.documentElement;
const main = document.getElementById("main");
const viewer = document.getElementById("viewer");
const system = visitorSystem();
const SYSTEMS = ["windows", "android", "linux"];
/** The site's pages: address, name, icon. */
const SITE = [["", "home", "home"], ["screens", "screens", "compass"], ["get", "get", "download"]];
/** The project's pages on GitHub, shown here too. */
const PROJECT = [["code", "folder"], ["changes", "refresh"], ["releases", "history"], ["issues", "lyrics"]];
/** Whose pictures the Screenshots page shows: the computer's or the phone's. */
let shown = matchMedia("(max-width: 860px)").matches ? "phone" : "pc";
let mark = "";

/** The page asked for, and what within it: "code" and "src/main.tsx". */
function route() {
  const [name, ...rest] = location.hash.replace(/^#\/?/, "").split("/");
  let at = "";
  try {
    at = rest.map(decodeURIComponent).join("/");
  } catch {
    // A broken address: the page itself is shown.
  }
  return Object.hasOwn(PAGES, name) || Object.hasOwn(REMOTE, name) ? [name, at] : ["", ""];
}
const filesOf = (name) => release.files.filter((file) => file.system === name);
const notesOf = (version) => `#/releases/${version}`;
function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // It just isn't remembered.
  }
}

/* ------------------------------------------------------------ pieces */

/** A picture of the app that opens in full size. */
function shot({ id, [root.lang]: [name] }, kind, sizes) {
  const [prefix, width, height, less] = kind === "pc" ? ["d", 2880, 1800, 1440] : ["p", 1236, 2676, 618];
  const file = `img/${prefix}-${id}`;
  return `<button type="button" class="${kind === "pc" ? "shot" : "phone"}" data-full="${file}.webp" data-label="${name}" aria-label="${t("enlarge")} ${name}">
    <img src="${file}-small.webp" srcset="${file}-small.webp ${less}w, ${file}.webp ${width}w" sizes="${sizes}" width="${width}" height="${height}" alt="" decoding="async" loading="lazy">
  </button>`;
}

const sectionHead = (title, action = "") => `<div class="section-head"><h2>${title}</h2>${action}</div>`;

const menu = () => SYSTEMS.map((name) => `<p>${t(name)}</p>${filesOf(name).map(({ url, kind, size }) =>
  `<a role="menuitem" href="${url}"><span>${t(kind)}</span><small>${megabytes(size)}</small></a>`).join("")}`).join("<hr>");

function news() {
  const item = ({ version, date, picture, [root.lang]: [title, text] }, lead) => `<a class="story${lead ? " is-lead" : ""}" href="${notesOf(version)}">
      <span class="thumb"><img src="img/${picture}" alt="" decoding="async" loading="lazy"></span>
      <span class="story-copy"><h3>${title}</h3><p>${text}</p>${day(date)}</span>
    </a>`;
  const [first, ...others] = NEWS;
  return `<section class="block">${sectionHead(t("news"))}
    <div class="news">${item(first, true)}<div class="news-side">${others.slice(0, 3).map((one) => item(one)).join("")}
      <a class="button more" href="#/changes">${t("moreNews")}</a></div></div>
  </section>`;
}

function releases() {
  const backs = ["d-watch", "d-favorites", "d-music", "d-browse"];
  return `<section class="block">${sectionHead(t("latest"))}
    <div class="releases">${latest.map(({ version, date }, at) => `<a class="story" href="${notesOf(version)}">
      <span class="thumb is-version"><img src="img/${backs[at % backs.length]}-small.webp" alt="" decoding="async" loading="lazy"><b aria-hidden="true">${version}</b></span>
      <span class="story-copy"><h3>${t("version")} ${version}${at ? "" : `<span class="pick">${t("newest")}</span>`}</h3>${day(date)}</span>
    </a>`).join("")}</div>
    <a class="button more" href="#/releases">${t("viewAll")}</a>
  </section>`;
}

/* ------------------------------------------------------------- pages */

function homePage() {
  const [file] = filesOf(system);
  const [home] = SCREENS[0][1];
  const onComputer = root.dataset.theme === "light" ? { ...home, id: "home-light" } : home;
  return `<section class="spotlight">
      <div class="spotlight-art" aria-hidden="true"><img src="img/banner.webp" alt=""></div>
      <img class="spotlight-icon" src="img/icon.png" width="512" height="512" alt="">
      <div class="spotlight-copy">
        <p class="eyebrow">${t("version")} ${release.version}</p>
        <h1 tabindex="-1">Kurogane</h1>
        <div class="facts">${[...SYSTEMS, "free"].map((name) => `<span>${t(name)}</span>`).join("")}</div>
        <p>${t("tagline")}</p>
        <div class="actions">
          <a class="button primary" href="${file ? file.url : "#/get"}">${icon("download", 16)}${file ? `${t("downloadFor")} ${t(system)}` : t("download")}</a>
          <div class="menu-wrap"><button type="button" class="button" id="files" aria-haspopup="menu" aria-expanded="false">${t("allFiles")}${icon("chevron-down", 15)}</button></div>
        </div>
      </div>
    </section>
    ${news()}
    ${releases()}
    <section class="block">${sectionHead(t("look"), `<a class="button small" href="#/screens">${t("allScreens")}</a>`)}
      <div class="duo">${shot(onComputer, "pc", "(max-width: 860px) 92vw, 1150px")}${shot(home, "phone", "(max-width: 860px) 25vw, 270px")}</div>
    </section>
    <section class="block">${sectionHead(t("iconNow"))}
      <div class="icon-stage">
        <div class="icon-tile">
          <img src="img/icon.png" width="512" height="512" alt="${t("iconNow")}">
          <div class="sizes" aria-hidden="true">${[72, 48, 32, 22].map((size) => `<img src="img/icon.png" width="${size}" height="${size}" alt="">`).join("")}</div>
        </div>
        <div class="icon-tile">
          <div class="mark" role="img" aria-label="${t("iconDraw")}">${mark}</div>
          <button type="button" class="button" id="replay">${icon("refresh", 16)}${t("replay")}</button>
        </div>
      </div>
    </section>`;
}

function screensPage() {
  const tab = (name) => `<button type="button" data-kind="${name}" aria-pressed="${name === shown}">${t(name === "pc" ? "computer" : "phone")}</button>`;
  const sizes = shown === "pc" ? "(max-width: 860px) 94vw, 620px" : "(max-width: 860px) 44vw, 250px";
  return `<div class="page-head"><h1 tabindex="-1">${t("screens")}</h1><div class="tabs" role="group" aria-label="${t("kind")}">${tab("pc")}${tab("phone")}</div></div>
    <p class="lead">${t("screensLead")}</p>
    ${SCREENS.map(([group, all]) => [group, all.filter(({ phone }) => phone || shown === "pc")]).filter(([, list]) => list.length).map(([group, list]) => `<section class="block">${sectionHead(t(group))}
      <div class="gallery is-${shown}">${list.map((one) => `<figure>${shot(one, shown, sizes)}<figcaption><b>${one[root.lang][0]}</b><span>${one[root.lang][1]}</span></figcaption></figure>`).join("")}</div>
    </section>`).join("")}`;
}

function getPage() {
  const order = [...SYSTEMS].sort((a, b) => (b === system) - (a === system)).filter((name) => filesOf(name).length);
  const platform = (name) => {
    const [file] = filesOf(name);
    const yours = name === system;
    return `<section class="platform${yours ? " is-yours" : ""}">
      <h2>${t(name)}${yours ? `<span class="pick">${t("yours")}</span>` : ""}</h2>
      <p>${t(`${name}Text`)}</p>
      <a class="button primary" href="${file.url}">${icon("download", 16)}${t("download")} · ${megabytes(file.size)}</a>
    </section>`;
  };
  const row = (file, at) => `<div class="row">
      <div class="row-copy"><b>${t(file.kind)}${at ? "" : `<span class="pick">${t("getMain")}</span>`}</b><span><code>${file.name}</code></span></div>
      <a class="button small" href="${file.url}" aria-label="${t("download")} ${file.name}">${icon("download", 15)}${megabytes(file.size)}</a>
    </div>`;
  return `<div class="page-head"><h1 tabindex="-1">${t("get")}</h1><span class="badge">${t("version")} ${release.version}</span></div>
    <p class="lead">${t(system === "apple" ? "appleNote" : "getLead")}</p>
    <div class="platforms">${order.map(platform).join("")}</div>
    ${order.map((name) => `<section class="block">${sectionHead(t(name))}<div class="rows">${filesOf(name).map(row).join("")}</div></section>`).join("")}
    <section class="block"><div class="rows"><div class="row">
      <div class="row-copy"><b>${t("apple")}</b><span>${t("appleText")}</span></div>
      <a class="button small" href="${notesOf("0.8.1")}">${t("appleGo")}</a>
    </div></div></section>`;
}

const PAGES = { "": homePage, screens: screensPage, get: getPage };

/* ------------------------------------------------------------- shell */

function drawShell(at) {
  const site = (size, kind) => SITE.map(([href, key, name]) =>
    `<a${kind} href="#/${href}"${href === at ? ' aria-current="page"' : ""}>${icon(name, size)}<span>${t(key)}</span></a>`).join("");
  const current = (key) => (key === at ? ' aria-current="page"' : "");
  document.getElementById("sidebar").innerHTML = `<div class="sidebar-group"><p>Kurogane</p>${site(18, ' class="sidebar-link"')}</div>
    <div class="sidebar-group"><p>${t("project")}</p>${PROJECT.map(([key, name]) => `<a class="sidebar-link" href="#/${key}"${current(key)}>${icon(name)}<span>${t(key)}</span></a>`).join("")}</div>`;
  document.getElementById("bottom").innerHTML = `${site(22, "")}<button type="button" id="more" aria-haspopup="menu" aria-expanded="false"${at in REMOTE ? ' aria-current="true"' : ""}>${icon("more", 22)}<span>${t("more")}</span></button>`;

  for (const node of document.querySelectorAll("[data-t]")) node.textContent = t(node.dataset.t);
  for (const node of document.querySelectorAll("[data-i]")) node.innerHTML = icon(node.dataset.i, 15);
  for (const node of document.querySelectorAll("[data-label-t]")) node.setAttribute("aria-label", t(node.dataset.labelT));

  const dark = root.dataset.theme !== "light";
  const theme = document.getElementById("theme");
  theme.innerHTML = icon("moon", 17);
  theme.title = t(dark ? "toLight" : "toDark");
  theme.setAttribute("aria-label", theme.title);
  document.querySelector('meta[name="theme-color"]').content = dark ? "#1c1c1e" : "#f5f5f7";
  const lang = document.getElementById("lang");
  [lang.lang, lang.textContent, lang.title] = root.lang === "ar" ? ["en", "EN", "English"] : ["ar", "ع", "العربية"];
  lang.setAttribute("aria-label", lang.title);
}

function draw() {
  const [at, within] = route();
  main.innerHTML = at in REMOTE ? remoteFrame(at, within) : PAGES[at]();
  if (at in REMOTE) fillRemote(at, within);
  document.title = at ? `${t(at)} · Kurogane`
    : root.lang === "ar" ? "Kurogane: أنمي وأفلام وموسيقى في تطبيق واحد" : "Kurogane: anime, movies, series and music in one app";
  drawShell(at);
  watchMark();
}

/** Draws the mark when it comes into view, and again on request. */
function drawMark(node) {
  node.classList.remove("is-playing");
  void node.offsetWidth;
  node.classList.add("is-playing");
}

function watchMark() {
  const node = main.querySelector(".mark");
  if (!node) return;
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    drawMark(node);
  }, { threshold: 0.5 }).observe(node);
}

/* ------------------------------------------------- full-size pictures */

let pictures = [];
let open = 0;

function showPicture(at) {
  open = (at + pictures.length) % pictures.length;
  const { full, label } = pictures[open].dataset;
  const image = viewer.querySelector("img");
  image.src = full;
  image.alt = label;
  document.getElementById("viewer-name").textContent = pictures.length > 1 ? `${label} · ${open + 1}/${pictures.length}` : label;
}

function openViewer(button) {
  pictures = [...main.querySelectorAll("[data-full]")];
  showPicture(pictures.indexOf(button));
  viewer.showModal();
}

/* ----------------------------------------------------------- actions */

let opener = null;

function closeMenu(refocus = false) {
  const menuNode = document.querySelector(".menu");
  if (!menuNode) return false;
  menuNode.remove();
  opener.setAttribute("aria-expanded", "false");
  if (refocus) opener.focus();
  return true;
}

function openMenu(button) {
  opener = button;
  button.setAttribute("aria-expanded", "true");
  const isMore = button.id === "more";
  const items = isMore ? PROJECT.map(([key, name]) => `<a role="menuitem" class="with-icon" href="#/${key}">${icon(name)}${t(key)}</a>`).join("") : menu();
  // The bottom bar is glass, which would hold a menu placed inside it.
  (isMore ? document.body : button.parentElement).insertAdjacentHTML("beforeend", `<div class="menu" role="menu" aria-label="${t(isMore ? "more" : "allFiles")}">${items}</div>`);
  document.querySelector(".menu a").focus({ preventScroll: true });
}

const actions = {
  theme() {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    save("theme", root.dataset.theme);
    const [at] = route();
    // Only the home page has pictures that follow the theme.
    if (at) drawShell(at);
    else draw();
  },
  lang() {
    root.lang = root.lang === "ar" ? "en" : "ar";
    root.dir = root.lang === "ar" ? "rtl" : "ltr";
    save("lang", root.lang);
    draw();
  },
  replay: () => drawMark(main.querySelector(".mark")),
};

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, a");
  // The link must still be there when the browser follows it.
  if (event.target.closest(".menu")) {
    if (target) setTimeout(closeMenu);
    return;
  }
  const wasOpen = closeMenu() && opener === target;
  if (!target || viewer.contains(target)) return;
  const { full, kind, anchor, remote } = target.dataset;
  if (target.id === "files" || target.id === "more") {
    if (!wasOpen) openMenu(target);
  } else if (remote) pressRemote(remote, () => fillRemote(...route()));
  else if (anchor) {
    event.preventDefault();
    document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" });
  } else if (full) openViewer(target);
  else if (kind) {
    shown = kind;
    draw();
    main.querySelector(`[data-kind="${kind}"]`).focus({ preventScroll: true });
  } else if (target.classList.contains("skip-link")) {
    event.preventDefault();
    main.focus();
  } else actions[target.id]?.();
});

document.addEventListener("keydown", (event) => {
  const items = [...document.querySelectorAll(".menu a")];
  if (!items.length) return;
  if (event.key === "Escape" || event.key === "Tab") closeMenu(true);
  else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const at = items.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1);
    items[(at + items.length) % items.length].focus();
  }
});

viewer.addEventListener("click", (event) => {
  const step = event.target.closest("[data-step]")?.dataset.step;
  if (step) showPicture(open + Number(step));
  else viewer.close();
});
viewer.addEventListener("keydown", (event) => {
  const forward = root.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") showPicture(open + (event.key === forward ? 1 : -1));
});
viewer.addEventListener("close", () => pictures[open]?.focus());

addEventListener("hashchange", () => {
  draw();
  scrollTo(0, 0);
  main.querySelector("h1").focus({ preventScroll: true });
});

mark = await fetch("mark.svg").then((answer) => (answer.ok ? answer.text() : "")).catch(() => "");
draw();
loadReleases().then((changed) => {
  if (changed && !(route()[0] in REMOTE) && !document.querySelector(".menu") && !viewer.open) draw();
}, (error) => console.warn("Showing the last known releases", error));
