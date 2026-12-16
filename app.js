import { ICONS } from "./icons.js";
import { PAGES, TEXT } from "./text.js";
import { loadRelease, release, visitorSystem } from "./release.js";

const root = document.documentElement;
const main = document.getElementById("main");
const viewer = document.getElementById("viewer");
const system = visitorSystem();
const SYSTEMS = ["windows", "android", "linux"];
/** The site's own pages: address, name, icon. */
const SITE = [["", "overview", "play"], ["pages", "pages", "queue"], ["icon", "icon", "refresh"], ["get", "get", "download"]];
/** Which picture of a page to show: the computer's or the phone's. */
let shown = matchMedia("(max-width: 860px)").matches ? "phone" : "pc";
let mark = "";

const t = (key) => TEXT[root.lang][key] ?? key;
const words = (page) => page[root.lang];
const icon = (name, size = 18) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${ICONS[name]}</svg>`;
const megabytes = (size) => `${(size / 1e6).toFixed(size < 1e7 ? 1 : 0)} ${t("mb")}`;
const route = () => location.hash.replace(/^#\/?/, "");
const filesOf = (name) => release.files.filter((file) => file.system === name);
function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // It just isn't remembered.
  }
}

/* ------------------------------------------------------------ pieces */

function picture(page, kind) {
  const light = page.id === "home" && kind === "pc" && root.dataset.theme === "light" ? "-light" : "";
  const name = `img/${kind === "pc" ? "d" : "p"}-${page.id}${light}`;
  const [width, height, less] = kind === "pc" ? [2880, 1800, 1440] : [1236, 2676, 618];
  return { full: `${name}.webp`, small: `${name}-small.webp`, width, height, less };
}

function shot(page, kind, sizes, eager = false) {
  const { full, small, width, height, less } = picture(page, kind);
  const label = `${words(page)[0]} (${t(kind === "pc" ? "computer" : "phone")})`;
  return `<button type="button" class="${kind === "pc" ? "shot" : "phone"}" data-full="${full}" data-label="${label}" aria-label="${t("enlarge")} ${label}">
    <img src="${small}" srcset="${small} ${less}w, ${full} ${width}w" sizes="${sizes}" width="${width}" height="${height}" alt="" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>
  </button>`;
}

function card(page) {
  const badge = page.group === "Settings" ? "" : `<span class="badge">${t(`group${page.group}`)}</span>`;
  return `<a class="card${page.phone ? "" : " wide"}" href="#/${page.id}">
    <img src="${picture(page, page.phone ? "phone" : "pc").small}" alt="" loading="lazy" decoding="async">
    <span class="caption">${badge}<b>${words(page)[0]}</b></span>
  </a>`;
}

const heading = (title, extra = "") => `<div class="page-head"><h1 tabindex="-1">${title}</h1>${extra}</div>`;

const iconStage = () => `<div class="icon-stage">
    <div class="icon-tile">
      <img src="img/icon.png" width="512" height="512" alt="${t("iconNow")}">
      <div class="sizes" aria-hidden="true">${[72, 48, 32, 22].map((size) => `<img src="img/icon.png" width="${size}" height="${size}" alt="">`).join("")}</div>
    </div>
    <div class="icon-tile">
      <div class="mark" role="img" aria-label="${t("iconDraw")}">${mark}</div>
      <button type="button" class="button" id="replay">${icon("refresh", 16)}${t("replay")}</button>
    </div>
  </div>`;

const menu = () => SYSTEMS.map((name) => `<p>${t(name)}</p>${filesOf(name).map(({ url, kind, size }) =>
  `<a role="menuitem" href="${url}"><span>${t(kind)}</span><small>${megabytes(size)}</small></a>`).join("")}`).join("<hr>");

/* ------------------------------------------------------------- views */

function overview() {
  const [file] = filesOf(system);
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
    <section aria-labelledby="pages-title">
      <div class="rail-head"><h2 id="pages-title">${t("pages")}</h2>
        <div class="rail-controls"><a href="#/pages">${t("seeAll")}</a>
          <button type="button" class="round flip" data-rail="-1" aria-label="${t("previous")}">${icon("chevron-left", 16)}</button>
          <button type="button" class="round flip" data-rail="1" aria-label="${t("next")}">${icon("chevron-right", 16)}</button>
        </div>
      </div>
      <div class="rail">${PAGES.map(card).join("")}</div>
    </section>
    <section class="block"><h2>${t("look")}</h2>
      <div class="duo">${shot(PAGES[0], "pc", "(max-width: 860px) 92vw, 1150px")}${shot(PAGES[0], "phone", "(max-width: 860px) 25vw, 270px")}</div>
    </section>
    <section class="block"><h2>${t("iconNow")}</h2>${iconStage()}</section>`;
}

function appPage(page) {
  const [title, lead, details] = words(page);
  const kind = page.phone ? shown : "pc";
  const at = PAGES.indexOf(page);
  const before = PAGES[at - 1];
  const after = PAGES[at + 1];
  const tab = (name) => `<button type="button" data-kind="${name}" aria-pressed="${name === kind}">${t(name === "pc" ? "computer" : "phone")}</button>`;
  return `${heading(title, page.phone ? `<div class="tabs" role="group" aria-label="${t("kind")}">${tab("pc")}${tab("phone")}</div>` : "")}
    <p class="lead">${lead}</p>
    <div class="stage">${kind === "pc" ? shot(page, "pc", "(max-width: 860px) 94vw, 1270px", true) : `<div class="phones">${shot(page, "phone", "330px", true)}</div>`}</div>
    <section class="block"><h2>${t("inside")}</h2>
      <div class="rows">${details.map(([name, what, how]) => `<div class="row">${icon(name, 22)}<div class="row-copy"><b>${what}</b><span>${how}</span></div></div>`).join("")}</div>
    </section>
    <nav class="pager" aria-label="${t("pages")}">
      ${before ? `<a class="button flip" href="#/${before.id}">${icon("chevron-left", 15)}${words(before)[0]}</a>` : "<span></span>"}
      ${after ? `<a class="button flip" href="#/${after.id}">${words(after)[0]}${icon("chevron-right", 15)}</a>` : "<span></span>"}
    </nav>`;
}

function getPage() {
  const order = [...SYSTEMS].sort((a, b) => (b === system) - (a === system));
  const main = order.map((name) => {
    const [file] = filesOf(name);
    if (!file) return "";
    const yours = name === system;
    return `<section class="platform${yours ? " is-yours" : ""}">
      <h2>${t(name)}${yours ? `<span class="pick">${t("yours")}</span>` : ""}</h2>
      <p>${t(`${name}Text`)}</p>
      <a class="button primary" href="${file.url}">${icon("download", 16)}${t("download")} · ${megabytes(file.size)}</a>
    </section>`;
  });
  const all = order.map((name) => `<section class="block"><h2>${t(name)}</h2><div class="rows">${filesOf(name).map((file, at) => `<div class="row">
      <div class="row-copy"><b>${t(file.kind)}${at ? "" : `<span class="pick">${t("getMain")}</span>`}</b><span><code>${file.name}</code></span></div>
      <a class="button small" href="${file.url}" aria-label="${t("download")} ${file.name}">${icon("download", 15)}${megabytes(file.size)}</a>
    </div>`).join("")}</div></section>`);
  return `${heading(t("get"), `<span class="badge">${t("version")} ${release.version}</span>`)}
    <p class="lead">${t(system === "apple" ? "appleNote" : "getLead")}</p>
    <div class="platforms">${main.join("")}</div>
    ${all.join("")}
    <section class="block"><div class="rows"><div class="row">
      <div class="row-copy"><b>${t("apple")}</b><span>${t("appleText")}</span></div>
      <a class="button small" href="https://github.com/PanDuroDev/Kurogane/releases/tag/v0.8.1">${t("appleGo")}</a>
    </div></div></section>`;
}

const siteViews = {
  "": overview,
  pages: () => `${heading(t("pages"), `<span class="badge">${PAGES.length}</span>`)}<p class="lead">${t("pagesLead")}</p><div class="grid">${PAGES.map(card).join("")}</div>`,
  icon: () => `${heading(t("icon"))}<p class="lead">${t("iconLead")}</p>${iconStage()}`,
  get: getPage,
};

/* ------------------------------------------------------------- shell */

function drawShell(at, page) {
  const link = (href, label, name, current) => `<a class="sidebar-link" href="#/${href}"${current ? ' aria-current="page"' : ""}>${icon(name)}<span>${label}</span></a>`;
  const group = (label, links) => `<div class="sidebar-group">${label && `<p>${label}</p>`}${links.join("")}</div>`;
  const pages = (name) => PAGES.filter((one) => one.group === name).map((one) => link(one.id, words(one)[0], one.icon, one === page));
  document.getElementById("sidebar").innerHTML = group(t("groupSite"), SITE.map(([href, key, name]) => link(href, t(key), name, href === at)))
    + group(t("groupDiscover"), pages("Discover")) + group(t("groupLibrary"), pages("Library")) + group("", pages("Settings"));
  document.getElementById("bottom").innerHTML = SITE.map(([href, key, name]) => {
    const current = href === at ? ' aria-current="page"' : page && href === "pages" ? ' aria-current="true"' : "";
    return `<a href="#/${href}"${current}>${icon(name, 22)}<span>${t(key)}</span></a>`;
  }).join("");

  for (const node of document.querySelectorAll("[data-t]")) node.textContent = t(node.dataset.t);
  for (const node of document.querySelectorAll("[data-i]")) node.innerHTML = icon(node.dataset.i, 15);

  const dark = root.dataset.theme !== "light";
  const theme = document.getElementById("theme");
  theme.innerHTML = icon("moon", 17);
  theme.title = t(dark ? "toLight" : "toDark");
  theme.setAttribute("aria-label", theme.title);
  document.querySelector('meta[name="theme-color"]').content = dark ? "#1c1c1e" : "#f5f5f7";
  const other = root.lang === "ar" ? ["en", "EN", "English"] : ["ar", "ع", "العربية"];
  const lang = document.getElementById("lang");
  [lang.lang, lang.textContent, lang.title] = other;
  lang.setAttribute("aria-label", other[2]);
  const close = document.getElementById("viewer-close");
  close.innerHTML = icon("close", 20);
  close.setAttribute("aria-label", t("close"));
}

function draw() {
  const address = route();
  const page = PAGES.find(({ id }) => id === address);
  const at = page || address in siteViews ? address : "";
  main.innerHTML = page ? appPage(page) : siteViews[at]();
  const name = page ? words(page)[0] : at && t(at);
  document.title = name ? `${name} · Kurogane` : root.lang === "ar" ? "Kurogane: أنمي وأفلام وموسيقى في تطبيق واحد" : "Kurogane: anime, movies, series and music in one app";
  drawShell(at, page);
  watchMark();
  watchRail();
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

function watchRail() {
  const rail = main.querySelector(".rail");
  if (!rail) return;
  const [back, on] = main.querySelectorAll("[data-rail]");
  const update = () => {
    const at = Math.abs(rail.scrollLeft);
    back.disabled = at < 8;
    on.disabled = at > rail.scrollWidth - rail.clientWidth - 8;
  };
  rail.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(rail);
}

/* ----------------------------------------------------------- actions */

function closeMenu(refocus = false) {
  const open = document.querySelector(".menu");
  if (!open) return false;
  open.remove();
  const button = document.getElementById("files");
  button.setAttribute("aria-expanded", "false");
  if (refocus) button.focus();
  return true;
}

function openMenu(button) {
  button.setAttribute("aria-expanded", "true");
  button.insertAdjacentHTML("afterend", `<div class="menu" role="menu" aria-label="${t("allFiles")}">${menu()}</div>`);
  button.nextElementSibling.querySelector("a").focus({ preventScroll: true });
}

const actions = {
  theme() {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    save("theme", root.dataset.theme);
    draw();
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
  const wasOpen = closeMenu();
  if (!target) return;
  const { full, label, kind, rail } = target.dataset;
  if (target.id === "files") {
    if (!wasOpen) openMenu(target);
  } else if (full) {
    const image = viewer.querySelector("img");
    image.src = full;
    image.alt = label;
    viewer.showModal();
  } else if (kind) {
    shown = kind;
    draw();
    main.querySelector(`[data-kind="${kind}"]`).focus({ preventScroll: true });
  } else if (rail) {
    const shelf = main.querySelector(".rail");
    shelf.scrollBy({ left: shelf.clientWidth * 0.8 * rail * (root.dir === "rtl" ? -1 : 1), behavior: "smooth" });
  } else if (target.classList.contains("skip-link")) {
    event.preventDefault();
    main.focus();
  } else actions[target.id]?.();
});

document.addEventListener("keydown", (event) => {
  const items = [...document.querySelectorAll(".menu a")];
  if (!items.length) return;
  if (event.key === "Escape") closeMenu(true);
  else if (event.key === "Tab") closeMenu(true);
  else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const at = items.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1);
    items[(at + items.length) % items.length].focus();
  }
});

viewer.addEventListener("click", () => viewer.close());
addEventListener("hashchange", () => {
  draw();
  scrollTo(0, 0);
  main.querySelector("h1").focus({ preventScroll: true });
});

mark = await fetch("mark.svg").then((answer) => (answer.ok ? answer.text() : "")).catch(() => "");
draw();
loadRelease().then((changed) => {
  if (changed && !document.querySelector(".menu")) draw();
}, (error) => console.warn("Showing the last known release", error));
