import { readFileSync, writeFileSync, mkdirSync, rmSync, renameSync, cpSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const read = path => readFileSync(path, "utf8");
const demo = process.argv.includes("--demo");
const verify = process.argv.includes("--verify");
const project = "cyberdemy-7e1b5";
const config = JSON.parse(read("settings.json"));
const target = JSON.parse(read(".firebaserc")).targets[project]?.hosting?.portal;
const issues = [];
const check = (ok, field) => { if (!ok) issues.push(field); };
const site = config.siteId;
check(/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(site) && target?.length === 1 && site === target[0],
  "siteId harus cocok dengan target portal di .firebaserc");
check(read("android/integration.patch").includes('android:host="' + site + '.web.app"'),
  "domain Android di android/integration.patch");
check(!process.env.GCLOUD_PROJECT || !verify || process.env.GCLOUD_PROJECT === project, "project Firebase");
if (demo && !verify) {
  Object.assign(config, {
    email: "demo@example.invalid", effectiveDate: "2026-12-31", deletionDays: 30,
    retention: "Pratinjau lokal. Isi masa penyimpanan akun, log, cadangan, analitik dan korespondensi sebelum publikasi.",
    signingSha256: []
  });
}
for (const field of ["developer", "email", "effectiveDate", "retention"]) {
  if (typeof config[field] !== "string") config[field] = "";
  config[field] = config[field].trim();
  check(config[field] && !/{{|}}|<[^>]+>/.test(config[field]), field);
}
const day = new Date(config.effectiveDate + "T00:00:00Z");
check(/^\d{4}-\d\d-\d\d$/.test(config.effectiveDate) && Number.isFinite(+day) &&
  day.toISOString().startsWith(config.effectiveDate), "effectiveDate (YYYY-MM-DD)");
check(/^[a-z0-9._+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(config.email) &&
  (demo || !/(?:@example\.(com|org|net)|\.invalid|\.test)$/i.test(config.email)), "email publik");
check(Number.isSafeInteger(config.deletionDays) && config.deletionDays > 0, "deletionDays (angka positif)");
const fingerprints = Array.isArray(config.signingSha256) ?
  config.signingSha256.map(value => String(value).trim().toUpperCase()) : [];
if (!demo || verify) {
  check(fingerprints.length && fingerprints.every(value =>
    /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(value) && new Set(value.split(":")).size > 1),
    "signingSha256 (sertifikat App Signing, 32 pasangan hex dipisahkan titik dua)");
}
if (issues.length) {
  console.error("Lengkapi settings.json dan periksa konfigurasi berikut sebelum deploy:");
  for (const item of new Set(issues)) console.error(" - " + item);
  process.exit(1);
}

const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const email = escape(config.email);
const mail = (subject, body = "") => "mailto:" + email + "?subject=" +
  encodeURIComponent(subject) + "&amp;body=" + encodeURIComponent(body);
const variables = {
  developer: escape(config.developer),
  date: new Intl.DateTimeFormat("id-ID", {dateStyle:"long", timeZone:"UTC"}).format(day),
  contact: '<a href="mailto:' + email + '">' + email + "</a>",
  retention: escape(config.retention),
  days: config.deletionDays,
  origin: "https://" + site + ".web.app",
  request: mail("Hapus akun Cyberdemy", "Saya meminta penghapusan akun Cyberdemy saya beserta data terkait."),
  report: mail("Laporan komunitas Cyberdemy"),
  support: mail("Bantuan Cyberdemy")
};
function render(source, fields) {
  return source.replace(/{{(\w+)}}/g, (_, key) => {
    if (!(key in fields)) throw new Error("Kolom hilang: " + key);
    return fields[key];
  });
}
const pages = [
  ["index", "Pusat bantuan", "Bantuan akun, penghapusan dan kebijakan privasi Cyberdemy."],
  ["privasi", "Kebijakan Privasi", "Pelajari penggunaan, pengamanan, retensi dan penghapusan data di Cyberdemy."],
  ["hapus-akun", "Hapus akun", "Ajukan penghapusan akun Cyberdemy dan data terkait melalui email."],
  ["bantuan", "Bantuan", "Dukungan login, tautan, laporan konten dan akun Cyberdemy."],
  ["komunitas", "Pedoman komunitas", "Aturan forum, profil dan chat Cyberdemy."],
  ["shared-profile", "Profil pengguna", "Buka profil yang dibagikan melalui aplikasi Cyberdemy.", "profil"],
  ["shared-post", "Postingan forum", "Buka diskusi yang dibagikan melalui aplikasi Cyberdemy.", "postingan"],
  ["404", "Halaman tidak ditemukan", "Periksa kembali alamat halaman."]
];
const staging = ".site-build";
rmSync(staging, {recursive:true, force:true});
mkdirSync(staging);
for (const file of ["brand.svg", "mark.png", "learn.png", "share.js", "style.css"]) {
  cpSync("assets/" + file, staging + "/assets/" + file);
}
for (const [slug,title,description,object] of pages) {
  const nav = pages.slice(1,4).map(([name,label]) =>
    '<a href="/' + name + '"' + (slug === name ? ' aria-current="page"' : "") + '>' + label + "</a>"
  ).join("");
  const head = object ? '<meta name="robots" content="noindex,nofollow,noarchive"><script defer src="/assets/share.js"></script>'
    : slug === "404" ? '<meta name="robots" content="noindex">'
    : '<link rel="canonical" href="' + variables.origin + '/' + (slug === "index" ? "" : slug) + '">';
  const template = read("templates/" + (object ? "share" : slug) + ".html");
  const banner = demo ? '<p class="notice">Demo lokal · Data contoh, belum untuk publikasi</p>' : "";
  const body = banner + render(template, {...variables, title, object});
  const html = render(read("templates/layout.html"), {...variables, title, description, head, nav, body});
  writeFileSync(staging + "/" + slug + ".html", html);
}
if (!demo) {
  const statements = [{
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "id.uny.cyberdemy",
      sha256_cert_fingerprints: [...new Set(fingerprints)]
    }
  }];
  mkdirSync(staging + "/.well-known");
  writeFileSync(staging + "/.well-known/assetlinks.json", JSON.stringify(statements,null,2) + "\n");
}
rmSync("public", {recursive:true, force:true});
renameSync(staging,"public");
console.log(demo ? "Demo lokal siap. Asset Links hanya dibuat untuk produksi." : "Situs siap untuk " + variables.origin);
