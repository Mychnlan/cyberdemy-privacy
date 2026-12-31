# Cyberdemy · Firebase Hosting dan Android App Links

Paket untuk **MychnlanDev**. Gunakan folder `cyberdemy-hosting` sebagai direktori deploy khusus. Firebase project `cyberdemy-7e1b5`, Site ID pilihan `cyberdemy-privacy`, target CLI `portal` dan Android package `id.uny.cyberdemy` sudah dikonfigurasi. Nama situs masih perlu dipastikan tersedia di project Anda. Paket ini belum dipublikasikan.

## Sebelum deploy · WAJIB DIISI

Edit **hanya lima nilai kosong di `settings.json`** jika Site ID tersedia. Teks dan kontak pada halaman web akan diisi otomatis. `node scripts/build.mjs` memeriksa format. Pemeriksaan kebenaran isi, persetujuan pengelola, dan pengujian proses dilakukan terpisah.

| Kolom | Nilai yang perlu Anda isi |
| --- | --- |
| `email` | Alamat publik yang aktif, menerima permintaan penghapusan, laporan dan pertanyaan privasi. Periksa kotak masuk dan spam dengan email uji. |
| `effectiveDate` | Tanggal mulai berlaku dalam format `YYYY-MM-DD`. Gunakan tanggal saat kebijakan benar-benar berlaku. |
| `deletionDays` | Ganti `null` dengan bilangan bulat positif tanpa tanda petik. Ini target hari kalender penyelesaian **setelah verifikasi**. Tentukan sesuai kapasitas pengelola. |
| `retention` | Satu paragraf lengkap. Jelaskan masa simpan data akun aktif, ketika dihapus, serta jenis, alasan dan durasi tambahan untuk setiap pengecualian. Cakup log, cadangan, analitik, email bantuan dan bukti penghapusan. Jika suatu data tidak disimpan lagi, jelaskan sesuai kenyataan. Teks yang sama muncul di halaman privasi dan hapus akun. |
| `signingSha256` | Array berisi SHA-256 **App signing key certificate** dari Play Console. Contoh struktur `["AA:BB:…:FF"]`. Ganti seluruh contoh dengan 32 pasangan heksadesimal. Jika ada rotasi sertifikat aktif, masukkan setiap fingerprint yang digunakan untuk distribusi, dipisahkan koma. |

Gunakan format JSON standar. Tulis nilai teks di dalam petik ganda. Hindari komentar dan koma setelah elemen terakhir. Untuk membuka editor di Cloud Shell gunakan `nano settings.json`, simpan dengan Ctrl+O, Enter, lalu Ctrl+X.

**Temukan sertifikat distribusi.** Buka Play Console → Cyberdemy → Integritas aplikasi → Penandatanganan aplikasi. Cari **Sertifikat kunci penandatanganan aplikasi** dan salin SHA-256. Play memakai kunci ini untuk APK yang diterima pengguna. Sertifikat upload dan debug biasanya berbeda. Simpan kunci privat, file JKS, sandi dan service account di luar folder situs. Hanya sidik jari publik yang diperlukan. [Petunjuk Android](https://developer.android.com/training/app-links/configure-assetlinks)

**Tinjau naskah sebelum publikasi.** Cocokkan `templates/privasi.html`, `templates/hapus-akun.html`, `templates/komunitas.html` dan `templates/bantuan.html` dengan AAB aktif, konfigurasi Google Analytics, penerima data, prosedur moderasi dan penghapusan yang benar-benar tersedia. Samakan dengan jawaban Keamanan Data. Apabila praktik Anda berbeda, sesuaikan berkas sumber tersebut dan lakukan build ulang.

## 1. Unggah dan ekstrak di Google Cloud Shell

Unggah `Cyberdemy_Firebase_Hosting_v2.zip` melalui menu Upload di Cloud Shell. Perintah berikut membuat folder terpisah dari `~/functions` dan `~/firebase.json`. Pakai folder baru jika sebelumnya sudah ada konfigurasi lokal yang ingin dipertahankan.

```bash
cd ~
unzip -n Cyberdemy_Firebase_Hosting_v2.zip -d ~/cyberdemy-web-v2
cd ~/cyberdemy-web-v2/cyberdemy-hosting
ls -a
node --version
npx --yes firebase-tools@latest --version
npx --yes firebase-tools@latest projects:list
```

Gunakan Node.js LTS yang kompatibel dengan CLI terbaru. Paket ini diuji dengan Node 24. Jika CLI meminta autentikasi, jalankan `npx --yes firebase-tools@latest login --no-localhost` dan pilih akun yang memiliki akses ke project. Jalankan kembali `projects:list` untuk memastikan `cyberdemy-7e1b5` terlihat.

File `.firebaserc`, `firebase.json` dan skrip sudah disediakan. Seluruh perintah Firebase berikut dijalankan dari folder paket ini. Konfigurasi situs berdiri sendiri sehingga tidak perlu menjalankan `firebase init` atau menimpa konfigurasi backend.

## 2. Buat atau periksa situs

Aktifkan Firebase Hosting di Firebase Console → Build → Hosting jika diperlukan. Cek daftar situs.

```bash
npx --yes firebase-tools@latest hosting:sites:list --project cyberdemy-7e1b5
```

Jika `cyberdemy-privacy` sudah ada di project ini, pastikan isi situs tersebut memang boleh diganti. Jika belum ada, jalankan sekali.

```bash
npx --yes firebase-tools@latest hosting:sites:create cyberdemy-privacy --project cyberdemy-7e1b5
```

Target `portal` di `.firebaserc` sudah menunjuk ke `cyberdemy-privacy`. Jika berkas tersembunyi hilang saat ekstraksi, pulihkan dari ZIP atau jalankan perintah berikut di folder paket.

```bash
npx --yes firebase-tools@latest target:apply hosting portal cyberdemy-privacy --project cyberdemy-7e1b5
```

Site ID harus unik. Bila nama ini dimiliki project lain, gunakan ID yang tersedia saat membuat situs, sesuaikan `siteId` di `settings.json`, target di `.firebaserc` dan **semua** kemunculan domain di `android/integration.patch`. Sesuaikan juga setiap URL pada panduan ini. Perubahan domain sesudah rilis memerlukan pembaruan aplikasi dan penanganan tautan lama.

## 3. Coba sebelum detail produksi tersedia

Mode demo memakai alamat email contoh, tanggal dan durasi simulasi. Ada penanda demo pada setiap halaman dan berkas App Links produksi belum dibuat. Jalankan terminal pertama.

```bash
node scripts/build.mjs --demo
npx --yes firebase-tools@latest emulators:start --only hosting --project cyberdemy-7e1b5
```

Di terminal kedua, jalankan pengujian berikut.

```bash
cd ~/cyberdemy-web-v2/cyberdemy-hosting
node scripts/check.mjs http://127.0.0.1:5000 --demo
```

Buka Web Preview Cloud Shell di port 5000 atau alamat emulator pada komputer lokal. Periksa navigasi, email, tampilan HP dan halaman berbagi. Hentikan emulator dengan Ctrl+C. URL Web Preview khusus untuk pengujian lokal. Beberapa fitur berbagi browser hanya tersedia melalui HTTPS atau localhost.

## 4. Build produksi dan periksa sebelum publikasi

Lengkapi lima isian di atas terlebih dahulu.

```bash
nano settings.json
node scripts/build.mjs
cat public/.well-known/assetlinks.json
npx --yes firebase-tools@latest emulators:start --only hosting --project cyberdemy-7e1b5
```

Di terminal kedua, uji konfigurasi lengkap.

```bash
cd ~/cyberdemy-web-v2/cyberdemy-hosting
node scripts/check.mjs http://127.0.0.1:5000
```

Perintah ini memeriksa halaman, tautan email, header keamanan, beberapa URL yang harus mengembalikan 404, dan hubungan aplikasi dengan domain. Cocokkan lagi sertifikat di file dengan Play Console. Hentikan emulator setelah pengujian.

`public/` dan `.site-build/` adalah folder keluaran khusus yang dibuat ulang saat build. Simpan perubahan hanya di `templates/`, `assets/`, `settings.json` dan `scripts/`. Folder situs berisi HTML, CSS, JavaScript lokal, logo, ilustrasi Cyberdemy dan Digital Asset Links. Skrip tidak membutuhkan npm install. Hook `predeploy` melakukan build ulang dari konfigurasi produksi dan menghentikan deploy jika ada isian yang belum lengkap.

## 5. Preview publik lalu deploy Firebase Hosting

Jalankan setelah build dan pengujian berhasil. Channel preview bersifat publik bagi siapa pun yang mengetahui URL. Gunakan data yang siap dipublikasikan. Tahap preview ini opsional.

```bash
npx --yes firebase-tools@latest hosting:channel:deploy alpha-review --only portal --expires 2d --project cyberdemy-7e1b5
```

Buka URL dari terminal dalam mode samaran, lalu periksa halaman kebijakan dan hapus akun tanpa login. URL preview berbeda dari domain produksi. Tombol salin, berbagi dan buka aplikasi selalu memakai domain produksi. Verifikasi App Links dilakukan setelah deploy live.

**Deploy live hanya ke target Hosting `portal`**. Perintah ini menggantikan versi situs pada target tersebut. Jalankan dari direktori paket.

```bash
cd ~/cyberdemy-web-v2/cyberdemy-hosting
node scripts/build.mjs
npx --yes firebase-tools@latest deploy --only hosting:portal --project cyberdemy-7e1b5
```

Lanjutkan hanya jika build dan deploy sukses. Periksa URL final berikut.

```bash
node scripts/check.mjs https://cyberdemy-privacy.web.app
curl -i https://cyberdemy-privacy.web.app/.well-known/assetlinks.json
```

Harapkan HTTP 200 langsung, `Content-Type: application/json`, nama paket `id.uny.cyberdemy` dan sidik jari yang sesuai. Uji juga dari perangkat dan koneksi berbeda. Pastikan URL kebijakan dapat dibuka di seluruh wilayah tanpa akun, tanpa editor, dan tanpa pembatasan akses. Untuk perubahan berikutnya, ulangi build, pengujian, dan deploy. Jika rilis bermasalah, buka Firebase Console → Hosting → situs `cyberdemy-privacy` → riwayat rilis, pilih versi stabil sebelumnya lalu gunakan Roll back jika tersedia, atau deploy ulang salinan stabil dari folder paket. Periksa kembali URL sesudahnya.

## 6. URL untuk Play Console

Tempel URL HTTPS produksi sesudah pemeriksaan di atas berhasil.

| Tujuan | URL |
| --- | --- |
| Konten aplikasi → Kebijakan privasi | https://cyberdemy-privacy.web.app/privasi |
| Keamanan Data → Hapus URL akun | https://cyberdemy-privacy.web.app/hapus-akun |
| Situs developer atau dukungan | https://cyberdemy-privacy.web.app/ |
| Bantuan aplikasi | https://cyberdemy-privacy.web.app/bantuan |
| Pedoman forum, profil dan chat | https://cyberdemy-privacy.web.app/komunitas |
| Android Digital Asset Links | https://cyberdemy-privacy.web.app/.well-known/assetlinks.json |

Gunakan URL tanpa akhiran `.html` atau garis miring tambahan. Hosting mengarahkan rute lama `/privasi/` dan `/hapus-akun/` ke alamat kanonis pada situs yang sama. Apabila tautan sebelumnya memakai domain lain, pertahankan domain lama atau siapkan pengalihan di sana.

Formulir penghapusan data tanpa menghapus akun merupakan pertanyaan terpisah. Halaman ini menawarkan permintaan penghapusan **akun beserta data terkait**. Pilih opsi penghapusan sebagian sesuai layanan yang benar-benar tersedia. Samakan jawaban tentang jenis data dan enkripsi dengan seluruh SDK dalam versi yang didistribusikan.

## 7. Terapkan patch pendamping Android

Firebase Hosting melayani web. Agar pengguna bisa membagikan URL dari Cyberdemy dan membuka detailnya melalui Android, terapkan `android/integration.patch` pada repository `Mychnlan/Cyberdemy-android-app`. Patch dibuat terhadap `develop` pada commit `660f4f63cd7deab711501102d2215de5187168f9`. Pakai working tree bersih. Letakkan folder hasil ekstraksi `cyberdemy-hosting` sejajar dengan folder repo atau sesuaikan lokasi patch pada perintah berikut.

```bash
cd Cyberdemy-android-app
git status --short
git fetch origin develop
git switch -c feat/cyberdemy-hosting-links origin/develop
git apply --check ../cyberdemy-hosting/android/integration.patch
git apply ../cyberdemy-hosting/android/integration.patch
git status --short
```

Jika pemeriksaan gagal, periksa perbedaan branch atau kemungkinan patch sudah terpasang sebelum meneruskan. File baru `SharedLink.kt` dan `cyberdemy_host.xml` juga perlu ikut saat commit. Gunakan konfigurasi Firebase Android project Anda di `app/google-services.json`. Jalankan dari PowerShell di Windows.

```powershell
.\gradlew.bat :app:assembleDebug :app:testDebugUnitTest :app:bundleRelease
```

Pada Linux atau macOS gunakan `./gradlew :app:assembleDebug :app:testDebugUnitTest :app:bundleRelease`. Siapkan `versionCode` yang lebih tinggi dan belum pernah digunakan untuk rilis Alpha. Buat AAB bertanda tangan dengan upload key yang terdaftar lewat Android Studio → Generate Signed App Bundle or APK → Android App Bundle → release. Distribusikan melalui jalur pengujian dan pasang dari Google Play untuk menguji sertifikat distribusi.

### Perilaku yang diharapkan

- **Pengaturan → Kebijakan Privasi / Hapus akun** membuka halaman web terkait. Penghapusan membutuhkan email yang benar-benar dikirim dan ditindaklanjuti.
- **My Profile → Bagikan** mengirim `https://cyberdemy-privacy.web.app/profil/{uid}` lewat menu berbagi Android. Profil yang ditampilkan memakai `getPublicPlayerProfile` yang sudah ada.
- **Forum → Detail Postingan → Bagikan** mengirim `https://cyberdemy-privacy.web.app/forum/post/{postId}`. Gunakan ID dokumen `forum_posts`. Aplikasi memuat postingan itu setelah pengguna masuk dan menyelesaikan verifikasi serta penyiapan akun. Konten yang hilang menampilkan pilihan kembali.
- Saat verifikasi App Links berhasil, mengetuk tautan dari aplikasi pesan dapat membuka Cyberdemy. Di browser, halaman perantara menyediakan salin tautan, tombol berbagi jika didukung, tombol buka aplikasi di Android, dan akses ke Google Play. Selama Alpha, penerima memerlukan akses pengujian. Setelah instalasi, ketuk ulang tautan asli.
- ID mengikuti pola `[A-Za-z0-9_-]{1,128}`. Ganti tanda kurung kurawal dan isinya dengan ID nyata. ID bisa terlihat di aplikasi penerima dan log akses. Hindari email, token autentikasi, isi chat dan informasi tambahan dalam URL. Tautan tidak memberi hak akses tambahan.
- Web menampilkan pratinjau generik. Aplikasi mengambil data melalui jalur akses lama. Tidak ada pembacaan Firestore dari situs. Profil atau postingan yang tidak ada tetap bisa memiliki halaman perantara dengan format URL valid. Keberadaan konten diperiksa oleh aplikasi.

### Verifikasi di ponsel Android 12 ke atas

Aktifkan USB debugging dan gunakan Android SDK Platform Tools. Jalankan dua perintah pertama, tunggu beberapa menit, lalu periksa status domain.

```bash
adb shell pm set-app-links --package id.uny.cyberdemy 0 all
adb shell pm verify-app-links --re-verify id.uny.cyberdemy
adb shell pm get-app-links id.uny.cyberdemy
```

Cari `cyberdemy-privacy.web.app: verified`. Ganti `UID_UJI` dan `POST_ID_UJI` dengan ID akun dan dokumen uji nyata.

```bash
adb shell am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d "https://cyberdemy-privacy.web.app/profil/UID_UJI"
adb shell am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d "https://cyberdemy-privacy.web.app/forum/post/POST_ID_UJI"
```

Uji dari dua akun pada kondisi sudah masuk, belum masuk, aplikasi tertutup, aplikasi aktif, ID tidak tersedia, dan tanpa aplikasi terpasang. Periksa tombol kembali, chat, like dan komentar. Untuk link kebijakan dan penghapusan, pastikan browser tetap dapat membukanya walaupun aplikasi terpasang.

## 8. Operasional yang perlu disiapkan MychnlanDev

### Permintaan penghapusan

Situs membuka draf email. Tidak ada server penghapus otomatis di paket Hosting ini. Pastikan alamat aktif, ada penanggung jawab, dan uji proses dari awal sampai akhir dengan akun uji sebelum mencantumkan URL di Play Console.

1. Terima permintaan dan verifikasi pemilik melalui alamat akun terdaftar atau prosedur pemulihan yang sah. Jangan meminta sandi atau OTP. Jangan menghapus data berdasarkan UID dalam tautan berbagi.
2. Catat UID yang sudah diverifikasi dan telusuri referensi terkait. Cegah penulisan ulang saat penghapusan, termasuk tugas latar belakang dan sinkronisasi data. Gunakan akses admin yang sesuai. Periksa data lintas akun tanpa menghapus data pengguna lain yang tidak terkait.
3. Periksa `users/{uid}` dan seluruh subkoleksi, `leaderboard`, `public_appearance`, `friend_directory`, `push_devices`, relasi pengikut di kedua sisi, kotak masuk, `friend_chats` dan pesan, serta `forum_posts` berikut komentar dan reaksi di postingan lain. Cakup data latihan, reward, penyimpanan berkas, log dan analitik sesuai inventaris aktual.
4. Tangani akun Firebase Authentication dan data aplikasi sesuai prosedur. Penghapusan akun Auth dan dokumen induk Firestore saja masih bisa meninggalkan data lain, termasuk subkoleksi. Periksa ulang hasil, lakukan penanganan ulang jika sebagian gagal, lalu kirim konfirmasi setelah selesai. Kelola pengecualian retensi sesuai kebijakan yang dipublikasikan.
5. Uji bahwa akun dan konten lama tidak muncul kembali sesudah sinkronisasi, dan penghapusan tidak mengganggu akun uji lain.

### Forum dan chat

Tinjau pedoman komunitas dengan tim yang menangani laporan. Google Play mengatur konten buatan pengguna. Pastikan pengguna menyetujui ketentuan sebelum membuat konten, bisa melaporkan konten dan pengguna dari aplikasi, serta bisa memblokir pengguna pada interaksi langsung. Lakukan moderasi dan tindak lanjut. Halaman web menyediakan pedoman dan kanal email. Patch Android dalam paket ini hanya mencakup akses kebijakan, penghapusan, berbagi, dan pembukaan tautan. Fitur moderasi dalam aplikasi perlu diperiksa tersendiri sebelum peninjauan.

### Keamanan situs

Firebase melayani halaman publik menggunakan HTTPS. Konfigurasi menerapkan CSP yang membatasi sumber daya lokal, pemblokiran frame, `nosniff`, `no-referrer`, HSTS dan pembatasan izin browser. Halaman berbagi meminta mesin pencari menghindari pengindeksan serta memakai konten generik. Identitas dan konten pengguna tidak diambil oleh JavaScript. URL berbagi disusun ulang dari domain tetap dan ID yang lolos validasi. Parameter tambahan diabaikan saat menyalin tautan. Hanya keluaran `public/` yang diunggah. Aturan ignore sengaja mengizinkan folder `.well-known`. Pertahankan pembatasan Firestore yang mengharuskan login untuk forum dan fungsi backend untuk profil.

## 9. Pemecahan masalah

| Gejala | Pemeriksaan |
| --- | --- |
| `No currently active project` | Jalankan perintah dari folder hasil ekstraksi dan sertakan `--project cyberdemy-7e1b5`. |
| Target `portal` tidak ditemukan | Pastikan `ls -a` menampilkan `.firebaserc` dan cek target pada langkah 2. |
| Site ID sudah dipakai | Periksa daftar situs project. Jika berada di luar project, ikuti petunjuk penggantian domain pada langkah 2. |
| Build berhenti dengan daftar kolom | Perbaiki nilai yang disebut pada `settings.json`. Pastikan fingerprint memiliki 32 pasangan dan angka hari ditulis tanpa petik. |
| `assetlinks.json` mengembalikan 404 atau HTML | Jalankan build produksi, cek folder tersembunyi dan gunakan domain live yang tepat. Hindari rewrite global ke halaman utama. |
| Domain belum verified | Cocokkan host, package, sertifikat Play dan URL tanpa redirect. Periksa pengaturan aplikasi untuk membuka tautan, lalu ulangi verifikasi pada perangkat. |
| Tautan terbuka di browser | Periksa instalasi dari jalur Alpha, status domain, dan izin membuka tautan. Beberapa browser internal menahan tautan. Coba ketuk tautan dari aplikasi pesan lain. |
| Tombol email tidak membuka aplikasi | Salin alamat dan subjek yang ditampilkan di halaman, lalu kirim dari layanan email pengguna. |

## Referensi resmi

- [Kebijakan Data Pengguna Google Play](https://support.google.com/googleplay/android-developer/answer/10144311?hl=id)
- [Persyaratan penghapusan akun aplikasi](https://support.google.com/googleplay/android-developer/answer/13327111?hl=id)
- [Formulir Keamanan Data](https://support.google.com/googleplay/android-developer/answer/10787469?hl=id)
- [Kebijakan konten buatan pengguna](https://support.google.com/googleplay/android-developer/answer/9876937?hl=id)
- [Firebase Hosting multisite](https://firebase.google.com/docs/hosting/multisites)
- [Konfigurasi Hosting](https://firebase.google.com/docs/hosting/full-config)
- [Preview dan deploy](https://firebase.google.com/docs/hosting/test-preview-deploy)
- [Penghapusan data Firestore](https://firebase.google.com/docs/firestore/manage-data/delete-data)
- [Verifikasi Android App Links](https://developer.android.com/training/app-links/verify-applinks)
