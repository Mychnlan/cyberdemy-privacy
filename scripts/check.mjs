import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const settings = JSON.parse(readFileSync(new URL("../settings.json", import.meta.url)));
const base = new URL(process.argv[2] ?? "https://" + settings.siteId + ".web.app");
const demo = process.argv.includes("--demo");
async function check(path, expected, keyword) {
  const response = await fetch(new URL(path, base), {redirect:"manual", signal:AbortSignal.timeout(15000)});
  assert.equal(response.status, expected, path + " HTTP " + response.status);
  const body = await response.text();
  if (keyword) {
    assert.ok(body.includes(keyword), path + " isi tidak sesuai");
    assert.ok(!body.includes("{{"), path + " masih memuat penanda");
    assert.ok(response.headers.get("content-security-policy")?.includes("frame-ancestors 'none'"), path + " CSP");
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    if (!demo) assert.ok(!body.includes("Demo lokal") && !body.includes("example.invalid"));
  }
  console.log(response.status, path);
  return {response, body};
}

await check("/", 200, "Pusat bantuan");
await check("/privasi", 200, "Kebijakan Privasi Cyberdemy");
const deletion = await check("/hapus-akun", 200, "Hapus akun Cyberdemy");
assert.ok(deletion.body.includes("mailto:" + (demo ? "demo@example.invalid" : settings.email.trim()) + "?subject=Hapus%20akun"));
await check("/bantuan", 200, "Bantuan aplikasi");
await check("/komunitas", 200, "Pedoman komunitas");
await check("/profil/Coba_123", 200, "Profil pengguna");
await check("/forum/post/Contoh-abc", 200, "Postingan forum");
await check("/assets/share.js", 200);
await check("/profil/dilarang/ekstra", 404);
await check("/forum/post/abc!", 404);
await check("/settings.json", 404);
await check("/android/integration.patch", 404);
const link = await check("/.well-known/assetlinks.json", demo ? 404 : 200);
if (!demo) {
  assert.match(link.response.headers.get("content-type"), /^application\/json\b/);
  const [statement] = JSON.parse(link.body);
  assert.ok(statement.relation.includes("delegate_permission/common.handle_all_urls"));
  assert.equal(statement.target.package_name, "id.uny.cyberdemy");
  assert.deepEqual(statement.target.sha256_cert_fingerprints,
    [...new Set(settings.signingSha256.map(s => s.trim().toUpperCase()))]);
}
console.log("Pemeriksaan selesai.");
