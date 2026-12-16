import { REPO, REPO_URL } from "./release.js";
import { day, esc, icon, megabytes, t } from "./ui.js";

/** The project's GitHub pages, shown inside the site. */
const API = "https://api.github.com";
const RAW = `https://raw.githubusercontent.com/${REPO}/main/`;
/** How long an answer is kept, since GitHub gives each visitor 60 an hour. */
const FRESH = 10 * 60 * 1000;
const PER_PAGE = 30;
/** A longer file is left to GitHub. */
const LONGEST = 400_000;
const PICTURE = /\.(png|jpe?g|gif|webp|svg|ico)$/i;
const BINARY = /\.(icns|jar|keystore|woff2?|ttf|otf|zip|gz|mp[34]|exe|dll|so)$/i;

const memory = new Map();

/** What GitHub answers, through `pick`. An old answer is better than none. */
async function ask(url, pick = (data) => data, type = "application/vnd.github.html+json") {
  let kept = memory.get(url);
  if (!kept) {
    try {
      kept = JSON.parse(sessionStorage.getItem(url));
    } catch {
      // Nothing kept.
    }
  }
  if (kept && Date.now() - kept.at < FRESH) return kept.data;
  try {
    const answer = await fetch(url, type ? { headers: { Accept: type } } : {});
    if (!answer.ok) {
      const error = new Error(`GitHub answered ${answer.status}`);
      error.reason = answer.status === 404 ? "missing" : answer.status === 403 || answer.status === 429 ? "busy" : "failed";
      throw error;
    }
    const data = pick(answer.headers.get("content-type")?.includes("json") ? await answer.json() : await answer.text());
    kept = { at: Date.now(), data };
    memory.set(url, kept);
    try {
      sessionStorage.setItem(url, JSON.stringify(kept));
    } catch {
      // No room: it stays in memory.
    }
    return data;
  } catch (error) {
    if (kept && error.reason !== "missing") return kept.data;
    throw error;
  }
}

/* ------------------------------------------------- text from GitHub */

const pathLink = (path) => `#/code/${path.split("/").map(encodeURIComponent).join("/")}`;

/** The site's own address for a link into the project, or null. */
function inSite(url) {
  if (!url.href.startsWith(REPO_URL)) return null;
  const path = decodeURIComponent(url.pathname.slice(new URL(REPO_URL).pathname.length)).replace(/\/$/, "");
  if (path === "") return "#/code";
  if (path === "/releases" || path === "/releases/latest") return "#/releases";
  if (path === "/issues") return "#/issues";
  if (path === "/blob/main/CHANGELOG.md") return "#/changes";
  const [, release] = path.match(/^\/releases\/tag\/v?([\w.-]+)$/) ?? [];
  if (release) return `#/releases/${release}`;
  const [, issue] = path.match(/^\/issues\/(\d+)$/) ?? [];
  if (issue) return `#/issues/${issue}`;
  const [, file] = path.match(/^\/(?:blob|tree)\/main\/(.+)$/) ?? [];
  return file ? pathLink(file) : null;
}

/** GitHub's rendered text: only harmless parts, with its links kept in the site. */
function prose(html, { dir = "ltr", folder = "", untitled = false } = {}) {
  const page = new DOMParser().parseFromString(html ?? "", "text/html");
  // GitHub puts a heading's name on a link beside it, which goes.
  for (const node of page.querySelectorAll(".anchor[id]")) {
    const heading = node.parentElement.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading) heading.id = node.id;
  }
  for (const node of page.querySelectorAll("script, style, link, meta, base, iframe, object, embed, form, button, .anchor")) node.remove();
  if (untitled) page.querySelector("h1")?.remove();
  for (const node of page.querySelectorAll("*")) {
    for (const { name } of [...node.attributes]) if (/^on|^style$|^class$|^data-/.test(name)) node.removeAttribute(name);
  }
  for (const node of page.querySelectorAll("img[src], source[srcset]")) {
    const name = node.matches("img") ? "src" : "srcset";
    const url = new URL(node.getAttribute(name).split(" ")[0], RAW + folder);
    node.setAttribute(name, url.href);
    if (node.matches("img")) node.setAttribute("loading", "lazy");
  }
  for (const node of page.querySelectorAll("a")) {
    const href = node.getAttribute("href") ?? "";
    node.removeAttribute("target");
    if (href.startsWith("#")) {
      node.setAttribute("href", location.hash || "#/");
      node.dataset.anchor = `user-content-${href.slice(1)}`;
      continue;
    }
    let url = null;
    try {
      url = new URL(href, `${REPO_URL}/blob/main/${folder}`);
    } catch {
      // Not an address.
    }
    if (!url || !/^(https?|mailto):$/.test(url.protocol)) {
      node.removeAttribute("href");
      continue;
    }
    const own = inSite(url);
    node.setAttribute("href", own ?? url.href);
    if (!own) {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer");
    }
  }
  return `<div class="prose" dir="${dir}">${page.body.innerHTML}</div>`;
}

const outside = (url, label, kind = "small") => `<a class="button ${kind}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
const back = (href, label) => `<a class="button small back" href="${href}"><span class="flip">${icon("chevron-left", 15)}</span>${label}</a>`;

/* --------------------------------------------------------- the pages */

async function changesPage() {
  return prose(await ask(`${API}/repos/${REPO}/contents/CHANGELOG.md`, String, "application/vnd.github.html"), { untitled: true });
}

const shorter = ({ tag_name: tag, published_at: date, body_html: html, html_url: url, assets }) => ({
  version: tag.replace(/^v/, ""), date, html, url,
  files: assets.filter(({ name }) => !/\.(sig|json)$/.test(name)).map(({ name, size, browser_download_url: link }) => ({ name, size, link })),
});

const releaseBody = ({ html, files }) => `${prose(html)}
  ${files.length ? `<h3 class="files-title">${t("files")}</h3><div class="rows">${files.map(({ name, size, link }) => `<div class="row">
    <div class="row-copy"><span><code>${esc(name)}</code></span></div>
    <a class="button small" href="${esc(link)}" aria-label="${t("download")} ${esc(name)}">${icon("download", 15)}${megabytes(size)}</a></div>`).join("")}</div>` : ""}`;

let pagesOfReleases = 1;

async function releasesPage(version) {
  if (version) {
    const one = await ask(`${API}/repos/${REPO}/releases/tags/v${encodeURIComponent(version)}`, shorter);
    return `${back("#/releases", t("releases"))}<section class="panel"><h2>${t("version")} ${esc(one.version)}</h2>${day(one.date)}${releaseBody(one)}</section>`;
  }
  const pages = await Promise.all(Array.from({ length: pagesOfReleases }, (_, at) =>
    ask(`${API}/repos/${REPO}/releases?per_page=${PER_PAGE}&page=${at + 1}`, (all) => all.map(shorter))));
  return `<div class="folds">${pages.flat().map((one, at) => `<details class="panel"${at ? "" : " open"}>
      <summary><h2>${t("version")} ${esc(one.version)}${at ? "" : `<span class="pick">${t("newest")}</span>`}</h2>${day(one.date)}${icon("chevron-down")}</summary>
      ${releaseBody(one)}</details>`).join("")}</div>
    ${pages.at(-1).length === PER_PAGE ? `<button type="button" class="button after" data-remote="older">${t("older")}</button>` : ""}`;
}

/* Issues. What someone began to write is kept while the page is open. */
const draft = { title: "", body: "" };
let issueState = "open";

const labels = (list) => list.map((name) => `<span class="badge">${esc(name)}</span>`).join("");

async function issuesPage(number) {
  if (number) {
    const address = `${API}/repos/${REPO}/issues/${Number(number)}`;
    const one = await ask(address, (data) => ({ title: data.title, html: data.body_html, by: data.user?.login, date: data.created_at, state: data.state, url: data.html_url, replies: data.comments, labels: data.labels.map(({ name }) => name) }));
    const replies = one.replies ? await ask(`${address}/comments?per_page=100`, (all) => all.map((data) => ({ html: data.body_html, by: data.user?.login, date: data.created_at }))) : [];
    return `${back("#/issues", t("allIssues"))}
      <article class="panel"><h2 dir="auto">${esc(one.title)}</h2>
        <p class="facts-line"><span class="badge is-${one.state === "open" ? "open" : "closed"}">${t(one.state)}</span>${labels(one.labels)}<span><bdi>${esc(one.by)}</bdi> · ${day(one.date)}</span></p>
        ${one.html ? prose(one.html, { dir: "auto" }) : ""}</article>
      ${replies.map((reply) => `<article class="panel"><p class="facts-line"><b><bdi>${esc(reply.by)}</bdi></b>${day(reply.date)}</p>${prose(reply.html, { dir: "auto" })}</article>`).join("")}
      <p class="after">${outside(one.url, t("reply"), "")}</p>`;
  }
  const tab = (name) => `<button type="button" data-remote="${name}" aria-pressed="${name === issueState}">${t(name)}</button>`;
  return `<form class="panel report" id="report">
      <h2>${t("newIssue")}</h2>
      <label>${t("issueTitle")}<input name="title" required maxlength="200" dir="auto" autocomplete="off" value="${esc(draft.title)}"></label>
      <label>${t("issueBody")}<textarea name="body" rows="6" maxlength="4000" dir="auto" placeholder="${t("issueHint")}">${esc(draft.body)}</textarea></label>
      <p class="note">${t("issueNote")}</p>
      <button class="button primary">${t("issueSend")}</button>
    </form>
    <section class="block"><div class="section-head"><h2>${t("reported")}</h2><div class="tabs" role="group" aria-label="${t("reported")}">${tab("open")}${tab("closed")}</div></div>
      <div id="reports"></div>
    </section>`;
}

/** The list under the form, which is there without waiting for it. */
async function reports() {
  const { count, list } = await ask(`${API}/search/issues?q=${encodeURIComponent(`repo:${REPO} is:issue is:${issueState}`)}&sort=created&per_page=50`,
    ({ total_count: total, items }) => ({ count: total, list: items.map((one) => ({ number: one.number, title: one.title, by: one.user?.login, date: one.created_at, replies: one.comments, labels: one.labels.map(({ name }) => name) })) }));
  return `${list.length ? `<div class="rows">${list.map((one) => `<a class="row" href="#/issues/${one.number}">
        <div class="row-copy"><b dir="auto">${esc(one.title)}</b><span>${one.number} · <bdi>${esc(one.by)}</bdi> · ${day(one.date)}${one.replies ? ` · ${t("replies")} ${one.replies}` : ""}</span></div>
        <span class="flip">${icon("chevron-right", 16)}</span></a>`).join("")}</div>` : `<p class="lead">${t("noIssues")}</p>`}
      ${count > list.length ? `<p class="after">${outside(`${REPO_URL}/issues?q=is%3Aissue+is%3A${issueState}`, t("restOnGitHub"), "")}</p>` : ""}`;
}

/* The code: folders from one list of the whole project, files as they are. */
const sizeOf = (size) => (size < 1000 ? `${size} B` : size < 1e6 ? `${(size / 1000).toFixed(size < 1e4 ? 1 : 0)} KB` : `${(size / 1e6).toFixed(1)} MB`);

function crumbs(path) {
  const parts = path.split("/");
  return `<nav class="crumbs" dir="ltr" aria-label="${t("folder")}"><a href="#/code">Kurogane</a>${parts.map((name, at) =>
    ` / ${at === parts.length - 1 ? `<b>${esc(name)}</b>` : `<a href="${pathLink(parts.slice(0, at + 1).join("/"))}">${esc(name)}</a>`}`).join("")}</nav>`;
}

async function fileView(path, size) {
  const raw = RAW + path.split("/").map(encodeURIComponent).join("/");
  const folder = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
  const onGitHub = outside(`${REPO_URL}/blob/main/${path}`, t("openOnGitHub"));
  if (PICTURE.test(path)) return `<div class="panel picture"><img src="${esc(raw)}" alt="${esc(path)}"></div>`;
  if (BINARY.test(path) || size > LONGEST) return `<div class="panel"><p class="lead">${t("noPreview")}</p>${onGitHub}</div>`;
  if (/\.md$/i.test(path)) {
    return `<div class="panel">${prose(await ask(`${API}/repos/${REPO}/contents/${path.split("/").map(encodeURIComponent).join("/")}`, String, "application/vnd.github.html"), { folder })}</div>`;
  }
  // As text whatever it holds, so a JSON file keeps its own layout.
  const answer = await fetch(raw);
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
  return `<pre class="panel source" dir="ltr" tabindex="0"><code>${esc(await answer.text())}</code></pre>`;
}

async function codePage(path) {
  const tree = await ask(`${API}/repos/${REPO}/git/trees/main?recursive=1`, (data) => data.tree.filter(({ type }) => type !== "commit").map(({ path: name, type, size }) => [name, type === "tree" ? -1 : size]));
  const here = path ? tree.find(([name]) => name === path) : ["", -1];
  if (!here) throw Object.assign(new Error("No such file"), { reason: "missing" });
  if (here[1] >= 0) return `${crumbs(path)}${await fileView(path, here[1])}`;
  const start = path ? `${path}/` : "";
  const inside = tree.filter(([name]) => name.startsWith(start) && !name.slice(start.length).includes("/"))
    .sort((a, b) => (a[1] >= 0) - (b[1] >= 0) || a[0].localeCompare(b[0], "en"));
  const list = `<div class="rows files" dir="ltr">${inside.map(([name, size]) => `<a class="row" href="${pathLink(name)}">
      ${icon(size < 0 ? "folder" : "file", 17)}<div class="row-copy"><b>${esc(name.slice(start.length))}</b></div>${size < 0 ? "" : `<small>${sizeOf(size)}</small>`}</a>`).join("")}</div>`;
  if (path) return crumbs(path) + list;
  // The files are worth showing even when the introduction doesn't come.
  const readme = await ask(`${API}/repos/${REPO}/readme`, String, "application/vnd.github.html").catch(() => "");
  return `${list}${readme ? `<section class="panel block">${prose(readme)}</section>` : ""}`;
}

/** Each page: what fills it, and where it is on GitHub. */
export const REMOTE = {
  code: { fill: codePage, lead: "codeLead", url: (at) => (at ? `${REPO_URL}/blob/main/${at}` : REPO_URL) },
  changes: { fill: changesPage, lead: "changesLead", url: () => `${REPO_URL}/blob/main/CHANGELOG.md` },
  releases: { fill: releasesPage, lead: "releasesLead", url: (at) => `${REPO_URL}/releases${at ? `/tag/v${at}` : ""}` },
  issues: { fill: issuesPage, lead: "issuesLead", url: (at) => `${REPO_URL}/issues${at ? `/${at}` : ""}` },
};

const waiting = () => `<p class="loading" role="status"><span></span>${t("loading")}</p>`;

export const remoteFrame = (name, at) => `<div class="page-head"><h1 tabindex="-1">${t(name)}</h1>${outside(REMOTE[name].url(at), t("openOnGitHub"))}</div>
  ${at ? "" : `<p class="lead">${t(REMOTE[name].lead)}</p>`}
  <div id="remote">${waiting()}</div>`;

let asked = 0;

/** Puts in `box` what `make` gives, unless the visitor asked for something else in the meantime. */
async function fillBox(box, make) {
  const turn = ++asked;
  box.setAttribute("aria-busy", "true");
  let html;
  try {
    html = await make();
  } catch (error) {
    console.warn("Nothing from GitHub", error);
    html = `<div class="panel" role="alert"><p>${t(error.reason === "missing" ? "missing" : error.reason === "busy" ? "busy" : "failed")}</p>
      <p class="after"><button type="button" class="button primary small" data-remote="again">${t("again")}</button></p></div>`;
  }
  if (turn !== asked || !box.isConnected) return;
  box.innerHTML = html;
  box.removeAttribute("aria-busy");
}

/** The list of reports, open or closed. */
function fillReports() {
  const box = document.getElementById("reports");
  for (const tab of document.querySelectorAll(".tabs [data-remote]")) tab.setAttribute("aria-pressed", tab.dataset.remote === issueState);
  box.innerHTML = waiting();
  return fillBox(box, reports);
}

/** Fills the frame that `remoteFrame` made. */
export async function fillRemote(name, at) {
  await fillBox(document.getElementById("remote"), () => REMOTE[name].fill(at));
  if (document.getElementById("reports")) await fillReports();
}

/** A press on one of these pages' own buttons. */
export async function pressRemote(what, refill) {
  if (what === "open" || what === "closed") {
    issueState = what;
    await fillReports();
    return;
  }
  if (what === "older") pagesOfReleases += 1;
  if (document.getElementById("reports")) await fillReports();
  else await refill();
  document.querySelector(`[data-remote="${what}"]`)?.focus({ preventScroll: true });
}

document.addEventListener("input", ({ target }) => {
  if (target.form?.id === "report") draft[target.name] = target.value;
});

/** GitHub takes the report itself, since it needs the visitor's account there. */
document.addEventListener("submit", (event) => {
  if (event.target.id !== "report") return;
  event.preventDefault();
  open(`${REPO_URL}/issues/new?${new URLSearchParams({ title: draft.title, body: draft.body })}`, "_blank", "noopener");
});
