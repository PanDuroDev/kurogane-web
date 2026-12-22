import { ICONS } from "./icons.js";
import { latest, loadReleases, release, REPO_URL, visitorSystem } from "./release.js";
import { FEATURES, RELEASES, SCREENS } from "./text.js";
import { day, esc, icon, megabytes, t } from "./ui.js";

const root = document.documentElement;
const main = document.getElementById("main");
const viewer = document.getElementById("viewer");
const small = matchMedia("(max-width: 860px)");
const system = visitorSystem();
const SYSTEMS = ["windows", "android", "linux"];
/** The site's pages: address, name, icon. */
const SITE = [["", "home", "home"], ["screens", "screens", "compass"], ["get", "get", "download"], ["icons", "icons", "emoji"]];
/** The project on GitHub: plain links, so the site asks GitHub for nothing to show them. */
const GITHUB = [
  ["code", "globe", REPO_URL],
  ["releases", "history", `${REPO_URL}/releases`],
  ["changes", "refresh", `${REPO_URL}/blob/main/CHANGELOG.md`],
  ["issues", "flag", `${REPO_URL}/issues`],
];
/** Pages the site used to show from GitHub: their old addresses now go there. */
const MOVED = {
  code: (at) => (at ? `${REPO_URL}/blob/main/${at}` : REPO_URL),
  changes: () => `${REPO_URL}/blob/main/CHANGELOG.md`,
  releases: (at) => `${REPO_URL}/releases${at ? `/tag/v${at}` : ""}`,
  issues: (at) => `${REPO_URL}/issues${at ? `/${at}` : ""}`,
};
/** Whose pictures the Screenshots page shows: the computer's or the phone's. */
let shown = matchMedia("(max-width: 860px)").matches ? "phone" : "pc";
/** The system whose files the download page shows. */
let chosen = SYSTEMS.includes(system) ? system : "windows";
/** The app's two drawn marks, read when the Icons page first opens. */
let marks = null;

/** The page asked for, and what within it. */
function route() {
  const [name, ...rest] = location.hash.replace(/^#\/?/, "").split("/");
  let at = "";
  try {
    at = rest.map(decodeURIComponent).join("/");
  } catch {
    // A broken address: the page itself is shown.
  }
  return [Object.hasOwn(PAGES, name) || Object.hasOwn(MOVED, name) ? name : "", at];
}
const filesOf = (name) => release.files.filter((file) => file.system === name);
const tagOf = (version) => `${REPO_URL}/releases/tag/v${version}`;
function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // It just isn't remembered.
  }
}

/* ------------------------------------------------------------ pieces */

const sectionHead = (title, action = "", text = "") =>
  `<div class="section-head"><div><h2>${title}</h2>${text ? `<p>${text}</p>` : ""}</div>${action}</div>`;
const chips = (label, list, current, key) => `<div class="chips" role="group" aria-label="${label}">${list.map(([value, name]) =>
  `<button type="button" data-${key}="${value}" aria-pressed="${value === current}">${name}</button>`).join("")}</div>`;
const external = (href, text, kind = "ghost small") => `<a class="${kind}" href="${href}" rel="noopener">${text}${icon("arrow-right", 14)}</a>`;

/** A picture of the app that opens in full size. */
function shot({ id, [root.lang]: [name, text] }, kind, sizes) {
  const [prefix, width, height, less] = kind === "pc" ? ["d", 2880, 1800, 1440] : ["p", 1236, 2676, 618];
  const file = `img/${prefix}-${id}`;
  return `<button type="button" class="${kind === "pc" ? "shot" : "phone"}" data-full="${file}.webp" data-label="${name}" data-about="${text}" aria-label="${t("enlarge")} ${name}">
    <img src="${file}-small.webp" srcset="${file}-small.webp ${less}w, ${file}.webp ${width}w" sizes="${sizes}" width="${width}" height="${height}" alt="" decoding="async" loading="lazy">
  </button>`;
}

/** Every file of the release, by system, for the menu. */
const filesMenu = () => SYSTEMS.map((name) => `<p>${t(name)}</p>${filesOf(name).map(({ url, kind, size }) =>
  `<a role="menuitem" href="${url}"><span>${t(kind)}</span><small>${megabytes(size)}</small></a>`).join("")}`).join("<hr>");

/** What a version brought, in a line: ours, or the first of its notes. */
function about(version, line) {
  const own = RELEASES[version]?.[root.lang];
  return own || line ? `<span${own ? "" : ' dir="auto"'}>${esc(own ?? line)}</span>` : "";
}

/* ------------------------------------------------------------- pages */

function homePage() {
  const [file] = filesOf(system);
  return `<section class="intro">
      <img class="intro-icon" src="img/icon.png?v=2" width="512" height="512" alt="">
      <h1 tabindex="-1">${t("headline")}</h1>
      <p class="lead">${t("tagline")}</p>
      <div class="actions">
        <a class="primary" href="${file ? file.url : "#/get"}">${icon("download", 18)}${file ? `${t("downloadFor")} ${t(system)}` : t("download")}</a>
        <div class="menu-wrap"><button type="button" class="ghost" id="files" aria-haspopup="menu" aria-expanded="false">${t("allFiles")}${icon("chevron-down", 14)}</button></div>
      </div>
      <p class="note">${t("version")} ${release.version}. ${t("runsOn")}</p>
    </section>
    <button type="button" class="showcase" data-full="img/${small.matches ? "p" : "d"}-home.webp" data-label="${SCREENS[0][root.lang][0]}" data-about="${SCREENS[0][root.lang][1]}" aria-label="${t("enlarge")} ${SCREENS[0][root.lang][0]}">
      <picture><source media="(max-width: 860px)" srcset="img/p-home-small.webp"><img src="img/d-home-small.webp" width="1440" height="900" alt="" fetchpriority="high"></picture>
    </button>
    <section class="block">${sectionHead(t("features"), `<a class="ghost small" href="#/screens">${t("allScreens")}</a>`)}
      <div class="cards">${FEATURES.map(({ icon: name, [root.lang]: [title, text] }) => `<article class="card">
        <span class="card-icon">${icon(name, 20)}</span><h3>${title}</h3><p>${text}</p></article>`).join("")}</div>
    </section>
    <section class="block">${sectionHead(t("latest"), external(`${REPO_URL}/releases`, t("onGitHub")))}
      <div class="rows">${latest.map(({ version, date, line }, at) => `<a class="row is-link" href="${tagOf(version)}" rel="noopener">
        <div class="row-copy"><b>${t("version")} ${version}${at ? "" : `<span class="badge">${t("newest")}</span>`}</b>${about(version, line)}</div>
        ${day(date)}${icon("chevron-right", 16)}
      </a>`).join("")}</div>
    </section>`;
}

function screensPage() {
  const onPc = shown === "pc";
  const figure = (one) => `<figure>${shot(one, shown, onPc ? "(max-width: 860px) 92vw, 520px" : "(max-width: 860px) 64vw, 240px")}
    <figcaption><b>${one[root.lang][0]}</b><span>${one[root.lang][1]}</span></figcaption></figure>`;
  return `<div class="page-head"><h1 tabindex="-1">${t("screens")}</h1>${chips(t("kind"), [["pc", t("computer")], ["phone", t("phone")]], shown, "kind")}</div>
    <p class="lead">${t("screensLead")}</p>
    <div class="gallery is-${shown}">${SCREENS.map(figure).join("")}</div>`;
}

/** What to do with the file, in order. */
function steps(file) {
  const command = `<code dir="ltr">chmod +x ${file.name}</code>`;
  return `<ol class="steps">${[1, 2, 3].map((at) => `<li>${t(`${chosen}Step${at}`).replace("%", command)}</li>`).join("")}</ol>`;
}

/** Which Linux file to pick, and the two things a distribution may leave out. */
function linuxNotes() {
  const command = (text) => `<code class="command" dir="ltr">${text}</code>`;
  const fill = (text, ...parts) => parts.reduce((all, part, at) => all.replace(`%${at + 1}`, part), text);
  const appImage = filesOf("linux").find(({ name }) => name.endsWith(".AppImage"))?.name ?? "Kurogane.AppImage";
  const note = (title, text) => `<div class="row"><div class="row-copy"><b>${title}</b><span>${text}</span></div></div>`;
  return `<section class="block">${sectionHead(t("onLinux"))}<div class="rows">
      ${note(t("whichFile"), t("whichFileText"))}
      ${note(t("fedora"), fill(t("fedoraText"), `<a href="https://rpmfusion.org/Configuration" rel="noopener">RPM Fusion</a>`, command("sudo dnf install gstreamer1-plugin-libav")))}
      ${note(t("fuse"), fill(t("fuseText"), command("sudo apt install libfuse2"), command("sudo apt install libfuse2t64"), command(`./${appImage} --appimage-extract-and-run`)))}
    </div></section>`;
}

function getPage() {
  const [file, ...others] = filesOf(chosen);
  const date = latest.find(({ version }) => version === release.version)?.date;
  const row = (one) => `<div class="row">
      <div class="row-copy"><b>${t(one.kind)}</b><span><code>${one.name}</code></span></div>
      <a class="action" href="${one.url}" aria-label="${t("download")} ${one.name}">${icon("download", 15)}${megabytes(one.size)}</a>
    </div>`;
  const fact = (title, text, action = "") => `<div class="row"><div class="row-copy"><b>${title}</b><span>${text}</span></div>${action}</div>`;
  const onPhone = chosen === "android";
  return `<div class="page-head"><h1 tabindex="-1">${t("get")}</h1>${chips(t("system"), SYSTEMS.map((name) => [name, t(name)]), chosen, "system")}</div>
    <p class="lead">${t(system === "apple" ? "appleNote" : "getLead")}</p>
    <section class="offer">
      <img src="img/icons/icon-128.png?v=2" width="64" height="64" alt="">
      <div class="offer-copy">
        <h2>${t("appFor")} ${t(chosen)}</h2>
        <p>${t(`${chosen}Text`)}</p>
        <a class="primary" href="${file.url}">${icon("download", 18)}${t("download")}</a>
        <p class="note">${t("version")} ${release.version}${date ? `${t("comma")} ${day(date)}` : ""}. ${t(file.kind)}${t("comma")} ${megabytes(file.size)}.</p>
      </div>
      ${onPhone && system !== "android" ? `<div class="scan"><img src="img/qr.svg" width="132" height="132" alt="${t("scanAlt")}"><p>${t("scan")}</p></div>` : ""}
    </section>
    <div class="columns">
      <section class="block">${sectionHead(t("install"))}${steps(file)}</section>
      ${others.length ? `<section class="block">${sectionHead(t("otherFiles"))}<div class="rows">${others.map(row).join("")}</div></section>` : ""}
    </div>
    ${chosen === "linux" ? linuxNotes() : ""}
    <section class="block">${sectionHead(t("goodToKnow"))}<div class="rows">
      ${fact(t("updates"), t("updatesText"), external(`${REPO_URL}/blob/main/CHANGELOG.md`, t("changes"), "action"))}
      ${fact(t("moving"), t(onPhone ? "movingAndroid" : "movingPc"))}
      ${fact(t("apple"), t("appleText"), external(tagOf("0.8.1"), t("appleGo"), "action"))}
      ${fact(t("license"), t("licenseText"), external(`${REPO_URL}/blob/main/LICENSE.md`, t("licenseGo"), "action"))}
    </div></section>`;
}

function iconsPage() {
  /** A picture of the icon at its own size, up to `most` pixels wide. */
  const tile = (file, name, size, most = 128, kind = "") => `<a class="icon-tile${kind}" href="img/icons/${file}?v=2" data-full="img/icons/${file}?v=2" data-label="${name}" data-about="${size} × ${size}">
      <span class="icon-art"><img src="img/icons/${file}?v=2" width="${Math.min(size, most)}" height="${Math.min(size, most)}" alt="" loading="lazy"></span>
      <b>${name}</b><small dir="ltr">${size} × ${size}</small>
    </a>`;
  const names = Object.keys(ICONS);
  return `<div class="page-head"><h1 tabindex="-1">${t("icons")}</h1></div>
    <p class="lead">${t("iconsLead")}</p>
    <section class="block">${sectionHead(t("appIcon"), "", t("appIconText"))}
      <div class="icon-grid">${[512, 256, 128, 64, 32].map((size) => tile(`icon-${size}.png`, "Kurogane", size)).join("")}</div>
    </section>
    <section class="block">${sectionHead(t("androidIcon"), "", t("androidIconText"))}
      <div class="icon-grid">${tile("android-launcher.png", t("launcher"), 192)}${tile("android-round.png", t("round"), 192)}
        ${tile("android-foreground.png", t("foreground"), 432, 128, " is-layer")}${tile("android-background.png", t("background"), 432)}${tile("android-monochrome.png", t("monochrome"), 432, 128, " is-layer")}</div>
    </section>
    <section class="block">${sectionHead(t("tiles"), "", t("tilesText"))}
      <div class="icon-grid">${tile("tile-310.png", t("tile"), 310)}${tile("tile-150.png", t("tile"), 150)}${tile("tile-44.png", t("tile"), 44)}${tile("store-50.png", t("store"), 50)}</div>
    </section>
    <section class="block">${sectionHead(t("marks"), "", t("marksText"))}
      <div class="mark-grid">
        <div class="mark-tile"><div class="mark" role="img" aria-label="${t("opening")}">${marks?.opening ?? ""}</div>
          <b>${t("opening")}</b><button type="button" class="ghost small" id="replay">${icon("refresh", 15)}${t("replay")}</button></div>
        <div class="mark-tile"><div class="mark is-refresh" role="img" aria-label="${t("refreshMark")}">${marks?.refresh ?? ""}</div><b>${t("refreshMark")}</b></div>
      </div>
    </section>
    <section class="block">${sectionHead(t("uiIcons"), "", t("uiIconsText").replace("%n", names.length))}
      <div class="glyphs">${names.map((name) => `<button type="button" class="glyph" data-copy="${name}" title="${name}">${icon(name, 24)}<span dir="ltr">${name}</span></button>`).join("")}</div>
    </section>`;
}

const PAGES = { "": homePage, screens: screensPage, get: getPage, icons: iconsPage };

/* ------------------------------------------------------------- shell */

function drawShell(at) {
  const site = (size, kind) => SITE.map(([href, key, name]) =>
    `<a${kind} href="#/${href}"${href === at ? ' aria-current="page"' : ""}>${icon(name, size)}<span>${t(key)}</span></a>`).join("");
  document.getElementById("sidebar").innerHTML = `<div class="sidebar-group"><p>Kurogane</p>${site(18, ' class="sidebar-link"')}</div>
    <div class="sidebar-group"><p>${t("project")}</p>${GITHUB.map(([key, name, href]) => `<a class="sidebar-link" href="${href}" rel="noopener">${icon(name)}<span>${t(key)}</span></a>`).join("")}</div>`;
  document.getElementById("bottom").innerHTML = site(22, ' class="bottom-nav-item"');
  document.getElementById("project").innerHTML = GITHUB.map(([key, , href]) => `<a href="${href}" rel="noopener">${t(key)}</a>`).join("")
    + `<a href="privacy.html">${t("privacy")}</a>`;

  for (const node of document.querySelectorAll("[data-t]")) node.textContent = t(node.dataset.t);
  for (const node of document.querySelectorAll("[data-i]")) node.innerHTML = icon(node.dataset.i, 18);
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
  if (Object.hasOwn(MOVED, at)) {
    location.replace(MOVED[at](within));
    return;
  }
  main.innerHTML = PAGES[at]();
  document.title = at ? `${t(at)} · Kurogane`
    : root.lang === "ar" ? "Kurogane: أنمي وأفلام وموسيقى في تطبيق واحد" : "Kurogane: anime, movies, series and music in one app";
  drawShell(at);
  if (at === "icons") showMarks();
}

/* ------------------------------------------------------------- marks */

/** Reads the marks once, then draws the opening one when it comes into view. */
async function showMarks() {
  if (!marks) {
    const read = (file) => fetch(file).then((answer) => (answer.ok ? answer.text() : "")).catch(() => "");
    const [opening, refresh] = await Promise.all([read("mark.svg?v=2"), read("img/icons/refresh-mark.svg?v=2")]);
    marks = { opening, refresh };
    if (route()[0] !== "icons") return;
    main.querySelector(".mark").innerHTML = opening;
    main.querySelector(".mark.is-refresh").innerHTML = refresh;
  }
  const node = main.querySelector(".mark");
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    drawMark(node);
  }, { threshold: 0.5 }).observe(node);
}

function drawMark(node) {
  node.classList.remove("is-playing");
  void node.offsetWidth;
  node.classList.add("is-playing");
}

async function copy(button) {
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
  } catch {
    return;
  }
  const label = button.querySelector("span");
  label.textContent = t("copied");
  button.classList.add("is-copied");
  setTimeout(() => {
    label.textContent = button.dataset.copy;
    button.classList.remove("is-copied");
  }, 1200);
}

/* ------------------------------------------------- full-size pictures */

let pictures = [];
let open = 0;

function showPicture(at) {
  open = (at + pictures.length) % pictures.length;
  const { full, label, about: text } = pictures[open].dataset;
  const image = viewer.querySelector(".viewer-stage img");
  image.src = full;
  image.alt = label;
  image.classList.toggle("is-layer", pictures[open].classList.contains("is-layer"));
  document.getElementById("viewer-name").innerHTML = `<b>${label}</b><span>${text}</span>`;
  for (const [index, thumb] of [...viewer.querySelectorAll(".viewer-strip button")].entries()) {
    thumb.toggleAttribute("aria-current", index === open);
    if (index === open) thumb.scrollIntoView({ block: "nearest", inline: "center" });
  }
}

/** Opens a picture in a window over the page, with a strip of the page's other pictures. */
function openViewer(button) {
  pictures = [...main.querySelectorAll("[data-full]")];
  viewer.classList.toggle("is-single", pictures.length < 2);
  viewer.querySelector(".viewer-strip").innerHTML = pictures.map((one, index) =>
    `<button type="button" data-at="${index}" aria-label="${one.dataset.label}, ${one.dataset.about}"${one.classList.contains("is-layer") ? ' class="is-layer"' : ""}><img src="${one.querySelector("img").getAttribute("src")}" alt=""></button>`).join("");
  viewer.showModal();
  showPicture(pictures.indexOf(button));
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
  button.parentElement.insertAdjacentHTML("beforeend", `<div class="menu" role="menu" aria-label="${t("allFiles")}">${filesMenu()}</div>`);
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

/** Redraws the page after a choice on it, keeping the choice focused. */
function choose(selector) {
  draw();
  main.querySelector(selector).focus({ preventScroll: true });
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, a");
  // The link must still be there when the browser follows it.
  if (event.target.closest(".menu")) {
    if (target) setTimeout(closeMenu);
    return;
  }
  const wasOpen = closeMenu() && opener === target;
  if (!target || viewer.contains(target)) return;
  const { full, kind, copy: name, system: wanted } = target.dataset;
  if (target.id === "files") {
    if (!wasOpen) openMenu(target);
  } else if (full) {
    // A new tab, when that is what was asked for.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    openViewer(target);
  }
  else if (name) copy(target);
  else if (wanted) {
    chosen = wanted;
    choose(`[data-system="${wanted}"]`);
  } else if (kind) {
    shown = kind;
    choose(`[data-kind="${kind}"]`);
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
  const { step, at } = event.target.closest("button")?.dataset ?? {};
  if (step) showPicture(open + Number(step));
  else if (at) showPicture(Number(at));
  else if (event.target === viewer || event.target.closest("[data-close]")) viewer.close();
});
viewer.addEventListener("keydown", (event) => {
  const forward = root.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") showPicture(open + (event.key === forward ? 1 : -1));
});
/** A finger drawn sideways turns to the next picture. */
let from = null;
viewer.addEventListener("touchstart", ({ touches, target }) => {
  from = touches.length === 1 && !target.closest(".viewer-strip") ? touches[0].clientX : null;
}, { passive: true });
viewer.addEventListener("touchend", (event) => {
  if (from === null) return;
  const moved = event.changedTouches[0].clientX - from;
  if (Math.abs(moved) < 50) return;
  // Or the press that follows would act on what is under the finger.
  event.preventDefault();
  showPicture(open + ((moved < 0) === (root.dir !== "rtl") ? 1 : -1));
});
viewer.addEventListener("close", () => pictures[open]?.focus());

addEventListener("hashchange", () => {
  draw();
  scrollTo(0, 0);
  main.querySelector("h1")?.focus({ preventScroll: true });
});

draw();
// Only the home and download pages show releases; they redraw if GitHub has newer ones.
loadReleases().then((changed) => {
  if (changed && ["", "get"].includes(route()[0]) && !document.querySelector(".menu") && !viewer.open) draw();
}, (error) => console.warn("Showing the last known releases", error));
