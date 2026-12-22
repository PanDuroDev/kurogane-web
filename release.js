/**
 * The releases: the only thing the site asks GitHub for.
 *
 * One request (the newest releases), kept in localStorage for a few hours, so
 * a visitor who browses every page costs GitHub one request at most. When the
 * kept answer is old, it is asked again with its ETag, and an unchanged answer
 * (304) does not count against GitHub's limit. What is written below is shown
 * until GitHub answers, or if it doesn't.
 */
export const REPO = "PanDuroDev/Kurogane";
export const REPO_URL = `https://github.com/${REPO}`;
const URL = `https://api.github.com/repos/${REPO}/releases?per_page=6`;
const KEY = "releases";
/** How long an answer is used without asking again. */
const FRESH = 6 * 60 * 60 * 1000;
/** How many the home page lists. */
const LISTED = 4;

const KNOWN = {
  version: "2.0.0",
  files: [
    ["Kurogane_2.0.0_x64-setup.exe", 5993376],
    ["Kurogane_2.0.0_x64_en-US.msi", 7806976],
    ["Kurogane_2.0.0_arm64-v8a.apk", 41893353],
    ["Kurogane_2.0.0_armeabi-v7a.apk", 32927365],
    ["Kurogane_2.0.0_x86_64.apk", 43494497],
    ["Kurogane_2.0.0_x86.apk", 42452417],
    ["Kurogane_2.0.0_amd64.AppImage", 154724856],
    ["Kurogane_2.0.0_amd64.deb", 8548728],
    ["Kurogane-2.0.0-1.x86_64.rpm", 8553118],
  ].map(([name, size]) => ({ name, size, url: `${REPO_URL}/releases/download/v2.0.0/${name}` })),
};

/** In the order shown; the first of each system is the one to recommend. */
const KINDS = [
  ["windows", "setup", /-setup\.exe$/],
  ["windows", "msi", /\.msi$/],
  ["android", "arm64", /arm64-v8a\.apk$/],
  ["android", "armv7", /armeabi-v7a\.apk$/],
  ["android", "x64", /x86_64\.apk$/],
  ["android", "x86", /x86\.apk$/],
  ["linux", "appimage", /\.AppImage$/],
  ["linux", "deb", /\.deb$/],
  ["linux", "rpm", /\.rpm$/],
];

const sort = ({ version, files }) => ({
  version,
  files: KINDS.flatMap(([system, kind, pattern]) => {
    const file = files.find(({ name }) => pattern.test(name));
    return file ? [{ ...file, system, kind }] : [];
  }),
});

/** The release whose files are offered. */
export let release = sort(KNOWN);
/** The newest releases, for the list. */
export let latest = [
  { version: "2.0.0", date: "2026-12-22" },
  { version: "1.9.0", date: "2026-12-22" },
  { version: "1.8.0", date: "2026-12-22" },
  { version: "1.7.0", date: "2026-12-22" },
];

const versionOf = ({ tag_name: tag }) => tag.replace(/^v/, "");

/** The first thing the notes say, without its marks. */
const firstLine = (notes) => (notes ?? "").split("\n")[0].replace(/^[-*]\s+/, "").match(/^\*\*(.+?)\*\*/)?.[1].replace(/[:.]$/, "") ?? "";

/** Only what the pages use, so what is kept stays small. */
const shorter = (all) => all
  .filter(({ draft, prerelease }) => !draft && !prerelease)
  .map((one) => ({
    version: versionOf(one),
    date: one.published_at,
    line: firstLine(one.body),
    files: one.assets.map(({ name, size, browser_download_url: url }) => ({ name, size, url })),
  }));

function use(found) {
  if (!found?.length) return;
  latest = found.slice(0, LISTED);
  // A release still being filled lacks files: offer the newest whole one.
  for (const one of found) {
    const sorted = sort(one);
    if (["windows", "android", "linux"].every((system) => sorted.files.some((file) => file.system === system))) {
      release = sorted;
      break;
    }
  }
}

function kept() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

/** What GitHub was last asked, used at once so the page is right from the start. */
const before = kept();
// An answer kept from before this page's own release would show an older one.
if (before?.data?.[0]?.version.localeCompare(KNOWN.version, "en", { numeric: true }) >= 0) use(before.data);

let asking = null;

/** Brings the releases up to date, at most once a visit. True when they changed. */
export function loadReleases() {
  asking ??= (async () => {
    if (before && Date.now() - before.at < FRESH) return false;
    const answer = await fetch(URL, { headers: { Accept: "application/vnd.github+json", ...(before?.etag ? { "If-None-Match": before.etag } : {}) } });
    let data = before?.data;
    if (answer.status !== 304) {
      if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
      data = shorter(await answer.json());
    }
    try {
      localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), etag: answer.headers.get("etag"), data }));
    } catch {
      // Not kept: asked again on the next visit.
    }
    const shown = JSON.stringify([release.version, latest]);
    use(data);
    return shown !== JSON.stringify([release.version, latest]);
  })();
  return asking;
}

/** The visitor's system, "apple" where no new version is made, or null. */
export function visitorSystem() {
  const agent = navigator.userAgent;
  if (/Android/i.test(agent)) return "android";
  if (/iPhone|iPad|iPod|Macintosh/i.test(agent)) return "apple";
  if (/Windows/i.test(agent)) return "windows";
  if (/Linux/i.test(agent)) return "linux";
  return null;
}
