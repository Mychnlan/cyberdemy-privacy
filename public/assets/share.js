const path = location.pathname;
const validLink = /^\/(profil|forum\/post)\/[A-Za-z0-9_-]{1,128}\/?$/.test(path);
const actions = document.querySelector("#actions");
const statusLine = document.querySelector("#status");

if (validLink) {
  const url = new URL(path.replace(/\/$/, ""), document.body.dataset.origin);
  const open = document.querySelector("#open");
  const copy = document.querySelector("#copy");
  const share = document.querySelector("#share");
  const fallback = document.querySelector("#manual");
  const play = document.querySelector("#play").href;
  const android = /Android/i.test(navigator.userAgent);

  actions.hidden = false;
  open.hidden = !android;
  open.href = "intent://" + url.host + url.pathname +
    "#Intent;scheme=https;package=id.uny.cyberdemy;S.browser_fallback_url=" +
    encodeURIComponent(play) + ";end";
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url.href);
      statusLine.textContent = "Tautan disalin.";
    } catch {
      fallback.hidden = false;
      fallback.value = url.href;
      fallback.select();
      statusLine.textContent = "Salin tautan di bawah ini.";
    }
  });
  if (navigator.share) {
    share.hidden = false;
    share.addEventListener("click", async () => {
      try {
        await navigator.share({ title: document.title, url: url.href });
      } catch (error) {
        if (error.name !== "AbortError") statusLine.textContent = "Gunakan Salin tautan untuk membagikan lewat aplikasi lain.";
      }
    });
  }
} else {
  statusLine.textContent = "Alamat tidak lengkap. Minta pengirim membagikan tautan asli.";
}
