# AGENTS — `wedding-invitation-v16`

Panduan konfigurasi, integrasi, dan standar template undangan versi 16. Disusun mengikuti acuan `../wedding-invitation-threejs/AGENTS.md`; visual 3D bukan bagian template ini, tetapi kontrak data, resolusi tenant, kelengkapan fungsi section, dan alur route mengikuti standar yang sama.

## 1. Tujuan dan ruang lingkup

Project ini adalah `wedding-invitation-v16` (package name historis `wedding-invitation-v11`), memakai Next.js 13.5.4 App Router, React 18, TypeScript, Tailwind, antd, framer-motion, dan Swiper. Sumber data undangan produksi adalah backend Laravel `../wedding_laravel`.

- Kerjakan project yang diminta pengguna. Jangan membuat project baru atau mengubah template/backend saudara tanpa permintaan.
- `wedding_laravel` adalah referensi baca; perubahan backend memerlukan penjelasan dan persetujuan pengguna.
- Pertahankan kontrak data, pemilihan tenant, nama tamu `?to=`, perilaku section, dan fitur dashboard saat mengubah desain.
- Terapkan sinkronisasi section dua arah sesuai bagian 7 `../wedding-invitation-threejs/AGENTS.md` saat menyesuaikan template lain dengan acuan project ini.

## 2. Tiga alur halaman

| Route | Entry dan komponen | Data dan interaksi |
| --- | --- | --- |
| `/` | `src/app/page.tsx` → `InvitationPageWrapper.tsx` | Data Laravel berdasarkan tenant; ucapan/RSVP memakai API |
| `/invitation` | `src/app/invitation/page.tsx` mengekspor entry `/` | Alias undangan dinamis yang sama |
| `/preview` | `src/app/preview/page.tsx` → `InvitationPageWrapper` + `previewData.ts` (`DEMO`) | Data dummy lokal; ucapan/RSVP hanya state browser |

Perbedaan ditentukan oleh **route**, bukan `NODE_ENV`. `/` tetap memakai backend saat development; `/preview` tetap demo saat deployment production. Jangan mengganti kegagalan produksi dengan data DEMO atau menyimpulkan integrasi backend berhasil hanya dari preview.

- `?to=Nama%20Tamu` untuk nama tamu pada kedua alur; wrapper memprioritaskan nilai query browser. Pemisah `#` dalam nilai harus ditulis `%23`.
- Entry server `/` mengganti `-` dengan spasi; wrapper memprioritaskan query browser. Verifikasi normalisasi nama saat mengubahnya.
- Preview ditandai `data.isPreview = true` di `previewData.ts`. Komponen `Greeting` memakai flag itu untuk mode ucapan lokal; jangan memakai flag ini pada data production.
- Halaman section seperti `/love` atau `/couple` hanyalah struktur App Router, bukan alur undangan utama. Berkas ada tidak berarti section terhubung ke wrapper.

## 3. Environment dan konfigurasi dasar

Baca `.env.example`, `.env` lokal, `package.json`, `next.config.js`, serta `src/utils/getTenant.ts`, `resolveTenant.ts`, `getApiBaseUrl.ts`, dan `getInvitationData.ts` sebelum mengubah integrasi. Next.js memuat environment otomatis; tidak perlu pemanggilan dotenv.

| Variabel | Fungsi dan aturan |
| --- | --- |
| `LARAVEL_API_URL` | Base URL backend Laravel, HTTP(S), tanpa `/api`, query, atau fragment. Dipakai server fetch, rewrite `/api/*`, dan host gambar Next/Image. Wajib untuk alur dinamis |
| `TENANT_ID` | Tenant tetap untuk satu undangan; harus nilai `users.domain`, bukan URL/domain lengkap. Berlaku di development dan production |
| `NEXT_PUBLIC_TENANT_ID` | Tenant development ketika `TENANT_ID` kosong; bukan pengganti konfigurasi production |
| `OG_TITLE`, `OG_DESCRIPTION` | Judul/deskripsi metadata di `src/app/layout.tsx` |
| `OG_URL` | URL publik frontend untuk metadata; bila diisi harus URL valid |
| `OG_IMAGE` | URL gambar Open Graph; opsional |

- `.env` lokal saat panduan ini disusun mengarah ke `https://tamunelo.xyz` dengan `NEXT_PUBLIC_TENANT_ID=replace-with-tenant-domain` (placeholder). Isi tenant yang benar-benar terdaftar untuk menguji alur dinamis; tanpa itu `/` menampilkan error tenant-missing/tenant-not-found.
- `.env` dan varian lokal tidak masuk git; jangan menyalin kredensial lokal ke dokumentasi.
- Perubahan env/`next.config.js` memerlukan restart dev, dan `LARAVEL_API_URL` harus tersedia pada **build dan runtime**. Variabel `NEXT_PUBLIC_*` masuk bundle browser saat build.
- Prioritas tenant (`resolveTenant.ts`): `TENANT_ID` → `NEXT_PUBLIC_TENANT_ID` (development) → label subdomain pertama dari `x-forwarded-host`/`host`. Localhost, IP, `www`, domain dasar, dan host bawaan Railway/Vercel/Netlify bukan tenant otomatis. Tenant env yang terisi tetapi tidak valid menghasilkan `null`.

## 4. Kontrak koneksi ke `wedding_laravel`

### Pengambilan data awal (server)

```text
src/app/page.tsx
  → getTenant() dari headers dan env
  → getInvitationData(tenant)
  → GET {LARAVEL_API_URL}/api/invitation/{tenant} langsung dari server Next.js
  → InvitationPageWrapper(data) atau InvitationLoadError
```

Fetch awal tidak melewati rewrite Next.js; memakai Axios dengan timeout 15 detik, memvalidasi base URL dan array `bridegroom`/`event`, lalu menambah `data.invitationTenant` untuk interaksi client. Kegagalan menghasilkan kode `tenant-missing`, `configuration`, `tenant-not-found`, `invalid-response`, atau `unavailable`; Laravel dapat mengirim JSON `status: "404"` meski HTTP 200, dan frontend menangani keduanya.

### Ucapan/RSVP (browser)

```text
src/app/greeting/page.tsx + src/lib/axios.js
  → /api/getmessages/{tenant} atau /api/sendgreeting/{tenant} pada origin frontend
  → rewrite next.config.js: /api/:path* → {LARAVEL_API_URL}/api/:path*
  → wedding_laravel
```

`src/lib/axios.js` memakai `baseURL: ""`; jangan mengganti request browser dengan host backend hardcode. `Greeting` memprioritaskan `data.invitationTenant`, mempoll pesan setiap 5 detik ketika dokumen terlihat, memvalidasi nama/ucapan/kehadiran, mempertahankan input saat gagal, dan memuat ulang daftar setelah submit. Endpoint `sendMessage` Laravel mengembalikan **redirect dashboard** setelah menyimpan, bukan record JSON — buktikan keberhasilan submit lewat penyimpanan/pengambilan ulang pesan.

### Properti penting respons API

`bridegroom`, `brideGroomLeft`, `brideGroomRight`, `event`, `allEvents`, `timeEvent`, `frontPage`, `backgroundImage`, `firstSectionImage`, `captions`, `defaultCaption`, `fontTitle`, `fontContent`, `loveStory` (`name`, `date`, `caption`, `images`), `bankUser` (`rekening`, `owner_name`, `bank`, `qr_path`), `brideGift` (`address`, `receive_name`), `preweddingPhoto`, `coverVideo`, `preweddingGalleryVideo`, `preweddingVideo` (legacy), `music` (`path_music`/`embed_link`), `liveStream`, `greetings`, `socmed`, `isItemNotPaid`, `invitationBaseUrl`.

- Galeri memakai `preweddingGalleryVideo` (video non-cover). Jangan memakai video pertama `preweddingVideo` sebagai cover secara implisit; cover template ini foto, bukan video.
- Musik diaktifkan dari interaksi tombol buka undangan (`isEnabled`), tidak autoplay saat komponen dipasang.
- Footer memakai `invitationBaseUrl` dari API untuk tautan logo; `https://tamunelo.xyz` hanya fallback.
- API mengirim URL media; pertahankan URL tersebut. `next.config.js` mengizinkan hostname backend untuk Next/Image.

## 5. Inventaris section dan urutan

Urutan komposisi di `InvitationPageWrapper.tsx`: Cover (`Front`) → `Section1` → `Section2` → `Couple` → `Date` → `Event` → Greeting → Gift → `BrideGift` → `Love` → `Gallery` → `Live` → `End` → `Footer` → `Navbar` + `BackgroundMusic`. Greeting/Gift/BrideGift berada dalam pembungkus latar `bg-14`, Live/End dalam pembungkus `bg-16`. Navbar dan musik adalah kontrol, bukan bab konten.

| Section/fungsi | Implementasi v16 | Sumber/keterangan dan gating |
| --- | --- | --- |
| Cover | `src/app/front/page.tsx` | `frontPage.front_page`/`backgroundImage.background_image` + fallback `/img/bg-9.png`; nama pasangan, tanggal event, nama tamu, tombol buka |
| Section1 | `src/app/section1/page.tsx` | Pembuka; logo, animasi masuk, snowfall |
| Section2 | `src/app/section2/page.tsx` | Teks pembuka/doa dari `captions`/`defaultCaption` (tipe 1) + `firstSectionImage`; null bila keduanya kosong |
| Couple | `src/app/couple/page.tsx` | `brideGroomLeft`/`Right`, orang tua, `socmed`; null bila tanpa data pasangan |
| Date | `src/app/date/page.tsx` | Countdown + peta `event[0].url`; anchor `#date`; null tanpa `event[0]` |
| Event | `src/app/event/page.tsx` | Kartu `allEvents` + Google Calendar; anchor `#location`; null tanpa `allEvents` |
| Greeting/RSVP | `src/app/greeting/page.tsx` | Baca/kirim ucapan; polling 5 detik; mode preview lokal via `isPreview` |
| Gift: transfer/QR | `src/app/gift/page.tsx` | Modal rekening (konvensional/digital) + modal QR (antd); tampil bila `bankUser` tersedia |
| Kirim kado/alamat | `src/app/gift/bridegift.tsx` | `brideGift.address`/`receive_name` + tombol salin; section terpisah dari modal Gift |
| Love | `src/app/love/page.tsx` | `loveStory`: `name`, `date`, `caption`, `images` (gambar/`date` opsional); null tanpa data cerita |
| Gallery | `src/app/gallery/page.tsx` | `preweddingGalleryVideo` (semua video, embed/MP4) + `preweddingPhoto` Swiper + lightbox; null bila caption, video, dan foto kosong |
| Live | `src/app/live/page.tsx` | Tombol tautan `liveStream[].url` (target `_blank`); caption tipe 4 |
| End | `src/app/end/page.tsx` | Penutup, `frontPage.front_page`, nama pasangan |
| Footer | `src/app/footer/page.tsx` | Logo TamuNelo + `invitationBaseUrl` |
| Navbar | `src/app/component/navbar/page.tsx` | Target `#couple`, `#location`, `#date`, `#greeting`, `#gallery` |
| Musik | `src/app/component/music/page.tsx` | `music.path_music`/`embed_link`; mulai dari interaksi buka (`isEnabled`) |
| Loading/error | `src/app/component/loading/page.tsx`, `src/app/component/InvitationLoadError.tsx` | Loading menunggu gambar + foto cover, watchdog 12 detik; error membedakan kode kegagalan |

Data optional tetap mengendalikan tampil/tidaknya section pada production; jangan mengisi cerita/rekening/alamat demo pada data production.

## 6. Layout dua panel

- Desktop (≥1024 px): media pasangan (foto cover) di panel kiri tetap; kolom undangan ≈448 px di kanan dan menjadi container scroll sendiri (`.invitationViewport` di `InvitationPageWrapper.module.css`). Saat cover tampil, scroll kolom dikunci.
- Mobile (<1024 px): panel kiri disembunyikan; undangan mengisi lebar layar.
- Navbar bawah, tombol musik kanan-atas, dan modal tetap berada dalam konteks kolom undangan.
- Atur animasi section (Observer, framer-motion) agar tetap terpicu oleh scroll container kolom; jangan memasang semua listener hanya pada `window`.
- Hormati `prefers-reduced-motion` pada scroll-behavior dan animasi.

## 7. Menjalankan dan pemeriksaan

```bash
npm ci
cp .env.example .env   # hanya setup baru; sesuaikan tenant sebelum menguji route dinamis
npm run dev            # port default 3000; pakai npm run dev -- -p <port> bila bentrok
```

- Hentikan dev server project ini sebelum `next build` (`.next` dipakai bersama).
- `npm run lint` — warning `no-img-element` gaya lama masih ada; build memakai `eslint.ignoreDuringBuilds`.
- `npm run build` lalu `npm run start`; pada platform dengan `PORT`, pakai `npx next start -H 0.0.0.0 -p "$PORT"` dengan environment yang sama saat build/runtime.

Pemeriksaan setelah perubahan aplikasi:

- `/preview` dan `/` tenant valid pada desktop (panel kiri + kolom 448 px) dan mobile (satu kolom). Pastikan `/invitation` tetap alias dinamis.
- Console/Network: CSS/JS termuat, tidak ada hydration error, request browser `/api/*` same-origin.
- Buka undangan: loading logo → cover foto + tanggal → konten; musik mulai setelah klik buka; watchdog tidak menggantung loading.
- Navigasi navbar menuju section yang benar (`#date` ke countdown, `#location` ke kartu acara) di dalam container scroll.
- RSVP: validasi field, submit, polling pembaruan pesan; input dipertahankan saat gagal. Di `/preview` ucapan hanya lokal dan hilang saat reload.
- Gift/QR/alamat: tombol salin, modal nested, tutup modal, layar kecil.
- Galeri: foto-only, video-only, dan campuran; video galeri tidak dijadikan cover.
- Data optional kosong menyembunyikan section terkait; tenant/config salah menampilkan error, bukan DEMO.

## 8. Batasan aktual

- Cover template ini foto; `coverVideo` dari backend belum dipakai di template ini. Bila tugasnya menambahkan cover video, gunakan `data.coverVideo` (`video_name`/`url_video`) dengan poster/fallback — jangan ambil video galeri pertama sebagai cover.
- Modal Gift (`fixed`) melebihi lebar kolom undangan pada desktop (perilaku lama yang dipertahankan); jangan dianggap terbatas pada kolom 448 px.
- Live menampilkan label `platform` apa adanya (fallback "Streaming"); tidak ada pemetaan platform lain.
- `page.tsx` di bawah `src/app/component/**` divalidasi Next sebagai route; props komponen di sana memakai `any` (pola project), bukan antarmuka tipe, agar lolos validasi export default.
- Preview memakai `DEMO` (`previewData.ts`) dengan aset lokal contoh (`/img/*`, `/testMusic.mp3`, embed YouTube contoh); data tersebut bukan data production.
