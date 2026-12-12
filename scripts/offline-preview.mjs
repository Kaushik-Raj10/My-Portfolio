// Turn Vite's local production build into a file that opens with a double-click.
import { readFile, writeFile, rename } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { resolve, relative, isAbsolute } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = resolve(root, "dist");
let html = await readFile(resolve(dist, "index.html"), "utf8");

async function localAsset(url) {
  const path = resolve(dist, url);
  const subpath = relative(dist, path);
  if (subpath.startsWith("..") || isAbsolute(subpath)) throw Error("Unexpected build asset " + url);
  return readFile(path, "utf8");
}

for (const match of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/g)) {
  const code = (await localAsset(match[1])).replace(/<\/script/gi, "<\\/script");
  html = html.replace(match[0], () => '<script type="module">' + code + "</script>");
}
for (const match of html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)) {
  const css = await localAsset(match[1]);
  html = html.replace(match[0], () => "<style>" + css + "</style>");
}
if (/<script\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"/.test(html)) throw Error("Unembedded build assets");
const notices = await readFile(resolve(root, "THIRD-PARTY-NOTICES.txt"), "utf8");
const noticeBlock = '<script type="text/plain" id="third-party-notices">' + notices.replace(/<\/script/gi, "<\\/script") + "</script>";
html = html.replace("</body>", () => noticeBlock + "</body>");
await writeFile(resolve(dist, "THIRD-PARTY-NOTICES.txt"), notices, "utf8");
await writeFile(resolve(root, ".preview-building.html"), html, "utf8");
// A file watcher may briefly hold the previous Windows preview during a rebuild.
const staged = resolve(root, ".preview-building.html");
const preview = resolve(root, "preview.html");
for (let attempt = 0; ; attempt++) {
  try {
    await rename(staged, preview);
    break;
  } catch (error) {
    if (!["EPERM", "EBUSY", "EACCES"].includes(error.code) || attempt === 6) throw error;
    await wait(90 * (attempt + 1));
  }
}
console.log("Offline preview ready: " + resolve(root, "preview.html"));