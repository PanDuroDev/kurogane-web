/** The releases. What is written here is shown until GitHub answers, or if it doesn't. */
export const REPO = "PanDuroDev/Kurogane";
export const REPO_URL = `https://github.com/${REPO}`;
/** How many the home page lists. */
const LISTED = 4;
const KNOWN = {
  version: "1.1.0",
  files: [
    ["Kurogane_1.1.0_x64-setup.exe", 4826004],
    ["Kurogane_1.1.0_x64_en-US.msi", 6574080],
    ["Kurogane_1.1.0_arm64-v8a.apk", 40468921],
    ["Kurogane_1.1.0_armeabi-v7a.apk", 31666077],
    ["Kurogane_1.1.0_x86_64.apk", 41988461],
    ["Kurogane_1.1.0_x86.apk", 40898025],
    ["Kurogane_1.1.0_amd64.AppImage", 153283064],
    ["Kurogane_1.1.0_amd64.deb", 7052818],
    ["Kurogane-1.1.0-1.x86_64.rpm", 7061733],
  ].map(([name, size]) => ({ name, size, url: `https://github.com/${REPO}/releases/download/v1.1.0/${name}` })),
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
  { version: "1.1.0", date: "2026-12-16" },
  { version: "1.0.0", date: "2026-12-16" },
  { version: "0.9.1", date: "2026-12-16" },
  { version: "0.9.0", date: "2026-12-16" },
];

const versionOf = ({ tag_name: tag }) => tag.replace(/^v/, "");

/** The first thing the notes say, without its marks. */
const firstLine = (notes) => (notes ?? "").split("\n")[0].replace(/^[-*]\s+/, "").match(/^\*\*(.+?)\*\*/)?.[1].replace(/[:.]$/, "") ?? "";

/** Asks GitHub for the newest releases. True when they differ from those shown. */
export async function loadReleases() {
  const answer = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=10`, { headers: { Accept: "application/vnd.github+json" } });
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
  const found = (await answer.json()).filter(({ draft, prerelease }) => !draft && !prerelease);
  if (!found.length) return false;
  const before = JSON.stringify([release.version, latest.map(({ version }) => version)]);
  latest = found.slice(0, LISTED).map((one) => ({ version: versionOf(one), date: one.published_at, line: firstLine(one.body) }));
  // A release still being filled lacks files: offer the newest whole one.
  for (const one of found) {
    const sorted = sort({ version: versionOf(one), files: one.assets.map(({ name, size, browser_download_url: url }) => ({ name, size, url })) });
    if (["windows", "android", "linux"].every((system) => sorted.files.some((file) => file.system === system))) {
      release = sorted;
      break;
    }
  }
  return before !== JSON.stringify([release.version, latest.map(({ version }) => version)]);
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
