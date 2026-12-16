import { ICONS } from "./icons.js";
import { TEXT } from "./text.js";

/** Small pieces every page uses. */
const root = document.documentElement;

export const t = (key) => TEXT[root.lang][key] ?? key;
export const icon = (name, size = 18) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${ICONS[name]}</svg>`;
export const megabytes = (size) => `${(size / 1e6).toFixed(size < 1e7 ? 1 : 0)} ${t("mb")}`;
export const day = (date) => `<time datetime="${date.slice(0, 10)}">${new Intl.DateTimeFormat(root.lang === "ar" ? "ar-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date))}</time>`;
/** Text from outside the site, made safe to put in a page. */
export const esc = (text) => String(text ?? "").replace(/[&<>"']/g, (one) => `&#${one.charCodeAt(0)};`);
