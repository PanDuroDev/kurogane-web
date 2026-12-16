/** The newest release. These are the files of 1.1.0, shown until GitHub answers, or if it doesn't. */
const REPO = "PanDuroDev/Kurogane";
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

export let release = sort(KNOWN);

/** Asks GitHub for the newest release. True when it is another one than shown. */
export async function loadRelease() {
  const answer = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
  const { tag_name: tag, assets } = await answer.json();
  const found = sort({
    version: tag.replace(/^v/, ""),
    files: assets.map(({ name, size, browser_download_url: url }) => ({ name, size, url })),
  });
  // A release still being filled has few files yet: keep the one known to work.
  const complete = ["windows", "android", "linux"].every((system) => found.files.some((file) => file.system === system));
  if (!complete || found.version === release.version) return false;
  release = found;
  return true;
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
