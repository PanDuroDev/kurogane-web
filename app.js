import { fillRemote, pressRemote, REMOTE, remoteFrame } from "./github.js";
import { latest, loadReleases, release, visitorSystem } from "./release.js";
import { stage } from "./stage.js";
import { FEATURES, NEWS, RELEASES, SCREENS } from "./text.js";
import { day, esc, icon, megabytes, t } from "./ui.js";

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
/** The system whose files the download page shows. */
let chosen = SYSTEMS.includes(system) ? system : "windows";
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
function shot({ id, [root.lang]: [name, text] }, kind, sizes) {
  const [prefix, width, height, less] = kind === "pc" ? ["d", 2880, 1800, 1440] : ["p", 1236, 2676, 618];
  const file = `img/${prefix}-${id}`;
  return `<button type="button" class="${kind === "pc" ? "shot" : "phone"}" data-full="${file}.webp" data-label="${name}" data-about="${text}" aria-label="${t("enlarge")} ${name}">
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

/** What a version brought, in a line: ours, or the first of its notes. */
function about(version, line) {
  const own = RELEASES[version]?.[root.lang];
  return own || line ? `<p${own ? "" : ' dir="auto"'}>${esc(own ?? line)}</p>` : "";
}

function releases() {
  const backs = ["d-watch", "d-favorites", "d-music", "d-browse"];
  return `<section class="block">${sectionHead(t("latest"))}
    <div class="releases">${latest.map(({ version, date, line }, at) => `<a class="story" href="${notesOf(version)}">
      <span class="thumb is-version"><img src="img/${backs[at % backs.length]}-small.webp" alt="" decoding="async" loading="lazy"><b aria-hidden="true">${version}</b></span>
      <span class="story-copy"><h3>${t("version")} ${version}${at ? "" : `<span class="pick">${t("newest")}</span>`}</h3>${about(version, line)}${day(date)}</span>
    </a>`).join("")}</div>
    <a class="button more" href="#/releases">${t("viewAll")}</a>
  </section>`;
}

/* ------------------------------------------------------------- pages */

function homePage() {
  const [file] = filesOf(system);
  return `<section class="hero">
      <img class="hero-icon" src="img/icon.png" width="512" height="512" alt="">
      <div class="hero-copy"><h1 tabindex="-1">${t("headline")}</h1><p>${t("tagline")}</p></div>
      <div class="hero-get">
        <div class="actions">
          <a class="button primary" href="${file ? file.url : "#/get"}">${icon("download", 16)}${file ? `${t("downloadFor")} ${t(system)}` : t("download")}</a>
          <div class="menu-wrap"><button type="button" class="button" id="files" aria-haspopup="menu" aria-expanded="false">${t("allFiles")}${icon("chevron-down", 15)}</button></div>
        </div>
        <p>${t("version")} ${release.version}. ${t("runsOn")}</p>
      </div>
    </section>
    ${stage()}
    <section class="block">${sectionHead(t("features"), `<a class="button small" href="#/screens">${t("allScreens")}</a>`)}
      <div class="features">${FEATURES.map(({ id, [root.lang]: [title, text] }) => `<article class="feature">
        <img src="img/f-${id}.webp" alt="" decoding="async" loading="lazy">
        <div><h3>${title}</h3><p>${text}</p></div></article>`).join("")}</div>
    </section>
    ${news()}
    ${releases()}
    <section class="block">${sectionHead(t("iconNow"))}
      <div class="icon-stage">
        <div class="icon-tile">
          <img src="img/icon.png" width="512" height="512" alt="${t("iconNow")}" loading="lazy">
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
  const onPc = shown === "pc";
  const tab = (name) => `<button type="button" data-kind="${name}" aria-pressed="${name === shown}">${t(name === "pc" ? "computer" : "phone")}</button>`;
  const words = (one) => `<figcaption><b>${one[root.lang][0]}</b><span>${one[root.lang][1]}</span></figcaption>`;
  const figure = (one) => `<figure>${shot(one, shown, onPc ? "(max-width: 860px) 88vw, 590px" : "(max-width: 860px) 64vw, 270px")}${words(one)}</figure>`;
  /** One screen on both devices, side by side and equally tall. */
  const pair = (one) => `<figure class="pair"><div>${shot(one, "pc", "(max-width: 860px) 88vw, 900px")}${shot(one, "phone", "260px")}</div>${words(one)}</figure>`;
  return `<div class="page-head"><h1 tabindex="-1">${t("screens")}</h1><div class="tabs" role="group" aria-label="${t("kind")}">${tab("pc")}${tab("phone")}</div></div>
    <p class="lead">${t("screensLead")}</p>
    ${SCREENS.map(([group, all]) => {
      const list = all.filter(({ phone }) => phone || onPc);
      if (!list.length) return "";
      const lead = onPc && list.length > 2 && list[0].phone ? list[0] : null;
      const rest = lead ? list.slice(1) : list;
      return `<section class="block">${sectionHead(t(group))}${lead ? pair(lead) : ""}
        <div class="gallery is-${shown}" data-count="${rest.length}">${rest.map(figure).join("")}</div></section>`;
    }).join("")}`;
}

/** What to do with the file, in order. */
function steps(file) {
  const command = `<code dir="ltr">chmod +x ${file.name}</code>`;
  return `<ol class="steps">${[1, 2, 3].map((at) => `<li>${t(`${chosen}Step${at}`).replace("%", command)}</li>`).join("")}</ol>`;
}

function getPage() {
  const [file, ...others] = filesOf(chosen);
  const tab = (name) => `<button type="button" data-system="${name}" aria-pressed="${name === chosen}">${t(name)}</button>`;
  const date = latest.find(({ version }) => version === release.version)?.date;
  const row = (one) => `<div class="row">
      <div class="row-copy"><b>${t(one.kind)}</b><span><code>${one.name}</code></span></div>
      <a class="button small" href="${one.url}" aria-label="${t("download")} ${one.name}">${icon("download", 15)}${megabytes(one.size)}</a>
    </div>`;
  const fact = (title, text, action = "") => `<div class="row"><div class="row-copy"><b>${title}</b><span>${text}</span></div>${action}</div>`;
  const onPhone = chosen === "android";
  return `<div class="page-head"><h1 tabindex="-1">${t("get")}</h1><div class="tabs" role="group" aria-label="${t("kind")}">${SYSTEMS.map(tab).join("")}</div></div>
    <p class="lead">${t(system === "apple" ? "appleNote" : "getLead")}</p>
    <section class="offer is-${onPhone ? "phone" : "pc"}">
      <div class="offer-copy">
        <img src="img/icon.png" width="72" height="72" alt="">
        <h2>${t("appFor")} ${t(chosen)}</h2>
        <p>${t(`${chosen}Text`)}</p>
        <a class="button primary big" href="${file.url}">${icon("download", 18)}${t("download")}</a>
        <p class="offer-facts">${t("version")} ${release.version}${date ? `${t("comma")} ${day(date)}` : ""}. ${t(file.kind)}${t("comma")} ${megabytes(file.size)}.</p>
      </div>
      ${onPhone && system !== "android" ? `<div class="scan"><img src="img/qr.svg" width="156" height="156" alt="${t("scanAlt")}"><p>${t("scan")}</p></div>` : ""}
      <div class="offer-art" aria-hidden="true"><img src="img/${onPhone ? "p-home" : "d-home"}-small.webp" alt=""></div>
    </section>
    <div class="get-more">
      <section><h2>${t("install")}</h2>${steps(file)}</section>
      ${others.length ? `<section><h2>${t("otherFiles")}</h2><div class="rows">${others.map(row).join("")}</div></section>` : ""}
    </div>
    <section class="block">${sectionHead(t("goodToKnow"))}<div class="rows">
      ${fact(t("updates"), t("updatesText"), `<a class="button small" href="#/changes">${t("changes")}</a>`)}
      ${fact(t("moving"), t(onPhone ? "movingAndroid" : "movingPc"))}
      ${fact(t("apple"), t("appleText"), `<a class="button small" href="${notesOf("0.8.1")}">${t("appleGo")}</a>`)}
    </div></section>`;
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
  const { full, label, about: text } = pictures[open].dataset;
  const image = viewer.querySelector("img");
  image.src = full;
  image.alt = label;
  document.getElementById("viewer-name").innerHTML = `<b>${label}</b><span>${text}</span><small dir="ltr">${open + 1} / ${pictures.length}</small>`;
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
    drawShell(route()[0]);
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
  const { full, kind, anchor, remote, system: wanted } = target.dataset;
  if (target.id === "files" || target.id === "more") {
    if (!wasOpen) openMenu(target);
  } else if (remote) pressRemote(remote, () => fillRemote(...route()));
  else if (anchor) {
    event.preventDefault();
    document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" });
  } else if (full) openViewer(target);
  else if (wanted) {
    chosen = wanted;
    draw();
    main.querySelector(`[data-system="${wanted}"]`).focus({ preventScroll: true });
  } else if (kind) {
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
/** A finger drawn sideways turns to the next picture. */
let from = null;
viewer.addEventListener("touchstart", ({ touches }) => {
  from = touches.length === 1 ? touches[0].clientX : null;
}, { passive: true });
viewer.addEventListener("touchend", (event) => {
  if (from === null) return;
  const moved = event.changedTouches[0].clientX - from;
  if (Math.abs(moved) < 50) return;
  // Or the press that follows would close the picture.
  event.preventDefault();
  showPicture(open + ((moved < 0) === (root.dir !== "rtl") ? 1 : -1));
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
