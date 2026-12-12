# Audit Kerapihan Website Rendi Virgo

Tanggal: 12 Desember 2026 · Cabang: `main` (3d25dab) · Cakupan: struktur repo, kode, aset, dependensi, dokumen, git, CI.
Audit ini hanya membaca, tidak ada file yang diubah selain laporan ini.

## 1. Ringkasan

Kode inti rapi. Masalahnya ada di **sampah di sekitar kode**: file hasil kerja yang ikut tercatat di git, aset terlalu besar, dan riwayat git yang membengkak.

| Area | Nilai | Catatan singkat |
|---|---|---|
| Struktur kode (app/components/lib/api) | **Baik** | Tidak ada komponen/lib yatim, tidak ada `console.log`, tidak ada TODO tertinggal |
| Kualitas kode | **Cukup** | 5 file lebih dari 1.000 baris, 15 `any`/`ts-ignore`, 96 inline style, 46 `!important` |
| Alat kualitas (lint/format) | **Kurang** | Tidak ada ESLint, Prettier, maupun `.editorconfig` |
| Aset statis | **Kurang** | 188,1 dari 200 MiB budget; 34 PNG lebih dari 1 MB |
| Git & repositori | **Kurang** | `.git` 1,8 GB; 146 MB file hasil kerja ikut tercatat; 6 branch lama |
| Dokumen | **Cukup** | Banyak dan berguna, tapi tanpa README dan tanpa indeks |
| Dependensi | **Baik** | 0 kerentanan; 1 paket tidak terpakai |
| CI | **Baik** | Typecheck, test, build, budget aset sudah berjalan |

## 2. Temuan (urut prioritas)

### P1 — Perlu ditangani

**1. Folder `reports/` dan `outputs/` tercatat di git (±146 MB, 167 file).**
Isinya hasil kerja satu kali: foto katalog hasil edit (`reports/catalog-photo-edits-*`, `catalog-imagery-*`), audit tanggal Oktober, dan satu file `.ndjson` 27 MB (`outputs/01a162f5-…/dhl-shipping-rates-proposal.xlsx.inspect.ndjson`). Ini bukan bagian dari website, tetapi ikut membengkakkan clone dan riwayat. Folder `output/` (tanpa s) sudah di-ignore, jadi ada tiga folder bernama mirip dengan nasib berbeda: `output/`, `outputs/`, `reports/`.

**2. Riwayat git 1,8 GB (pack 515 MB + objek lepas 1,28 GB).**
Blob terbesar adalah video stok di `deliverables/*/video/public/stock/*.mp4` (81 MB, 71 MB, 57 MB, dst.). File-file itu sudah dihapus dari disk dan di-ignore, tetapi masih ada di riwayat. Clone baru dan build di Coolify ikut menanggung beban ini.

**3. Budget aset hampir habis: 188,1 / 200 MiB.**
- `public/images` 111 MB, `public/models` 61 MB, `public/social` 12 MB.
- 269 PNG berbanding 17 WebP; 34 PNG di atas 1 MB. Terbesar: `public/images/editorial/dendritic-stone-16x9-4k-sharp.png` (10,7 MB), `stone-photo-collage-16x9.png` (8,2 MB), `dendritic-stone-16x9-4k.png` (7 MB).
- `public/images/editorial` (44 MB) memuat varian yang kemungkinan tidak dipakai bersamaan (`-4k`, `-4k-sharp`, `-watermarked`, `-watermarked-center`).
- `next.config.ts` sudah memakai AVIF/WebP lewat optimizer, jadi yang dikirim ke pengunjung lebih kecil; masalahnya ada pada ukuran repo dan batas budget, bukan kecepatan halaman.

**4. Tidak ada linter dan formatter.**
Tidak ditemukan ESLint, Prettier, atau `.editorconfig`, di root maupun di `api/`. Gaya kode hanya terjaga oleh kebiasaan; CI tidak bisa menangkap impor tak terpakai, aturan hooks, atau format yang tidak seragam.

### P2 — Sebaiknya dirapikan

**5. File terlalu besar (indikasi tanggung jawab bercampur).**
`app/admin/admin.css` 3.173 baris · `storefront.css` 1.798 · `api/src/lapidary/lapidary.service.ts` 1.791 · `settings/shipping/page.tsx` 1.711 · `lib/i18n.ts` 1.389 · `etsy-integration.service.ts` 1.383 · `orders.service.ts` 1.274 · `shipping.service.ts` 1.149 · `order-lifecycle.service.ts` 1.149 · `products.service.ts` 1.128. Total CSS 12.867 baris.

**6. Tidak ada README.**
Tidak ada `README.md` di root maupun `api/`. Orang baru (atau agen baru) tidak punya pintu masuk selain `AGENTS.md`/`CLAUDE.md`. Cara menjalankan lokal, variabel lingkungan, dan alur deploy tersebar di `DEPLOY-COOLIFY.md` dan `api/.env.example`.

**7. Branch lama menumpuk.**
Enam branch sudah sepenuhnya masuk `main` (0 commit di depan): `feat/trust-fixes-open-wholesale`, `fix/analytics-trust-polish`, `fix/cart-checkout-small-text`, `fix/dome-controls-visible`, `fix/rough-photo-shape`, dan `fix/storefront-throttle-mcp-pagination` (hanya lokal). `backup/pre-deploy-main` punya 1 commit yang tidak ada di `main` ("fix: harden customer registration and login", 24 Okt) — periksa dulu sebelum dihapus.

**8. Dependensi tidak terpakai.**
`@modelcontextprotocol/sdk` ada di `package.json` root tetapi tidak diimpor di `app/`, `lib/` (termasuk `lib/mcp/tools.ts`), `scripts/`, maupun `api/src`. `@fortawesome/fontawesome-svg-core` tidak diimpor langsung, tetapi wajib sebagai pasangan `react-fontawesome`, jadi aman. Versi tertinggal ringan: `react`/`react-dom` 19.2.0 → 19.3.1, `lucide-react` 1.61 → 1.90, `@types/node` 24 → 26 (tidak mendesak).

**9. Tautan dokumen putus setelah pemindahan kemarin.**
`docs/archive/AUDIT-FRONTEND.md` dan `IMPLEMENTATION-PLAN-FRONTEND.md` masih menyebut `PROJECT-PLAN.md` di root, padahal sekarang di `docs/archive/`. `agent-workspaces/sales/*.md` merujuk "project planning doc" dengan cara yang sama.

**10. Folder alat bantu AI di root.**
`.codex/`, `.opencode/` (61 MB, isinya `node_modules`), `.refact/`, `.zcode/`, `.video_agent/`, `.claude/`. Hanya `.codex` yang tercatat di git; sisanya lokal. Tidak merusak apa pun, tetapi membuat root terlihat ramai (42 entri).

### P3 — Kosmetik

**11. Kualitas kode ringan.** 15 pemakaian `any`/`@ts-ignore`/`@ts-expect-error`, 96 `style={{…}}` inline, 46 `!important`. Angkanya wajar untuk situs sebesar ini; pantau saja.

**12. Penamaan versi.** `public/models/lapidary/*-v1/` berisi `front-v2.png` dan `poster-v2.png` (jadi folder v1 berisi file v2). Membingungkan, tetapi mengubah nama berisiko merusak rujukan; tidak perlu diubah kecuali ada alasan lain.

**13. `docs/` datar.** 17 file di `docs/audits/` bercampur laporan, CSV, dan artefak tes (`LR-20261025-0001-*.json/.txt`). Ada `docs/archive/`, tetapi belum ada aturan kapan sebuah audit dipindah ke sana.

**14. File lokal yang tidak dilacak (19 perubahan).** WIP beranda, `AGENTS.md` dan `next-env.d.ts` yang diubah otomatis oleh `next dev`, serta `agent-workspaces/`, `docs/redesign/`, dan audit Desember yang belum di-commit.

## 3. Yang sudah baik

- Tidak ada komponen atau modul `lib/` yang yatim (dicek dengan skrip impor).
- Nol `console.log`/`debug` dan nol TODO/FIXME di `app`, `components`, `lib`, `api/src`.
- `.env` dan `.env.local` tidak tercatat di git (hanya `api/.env.example`).
- `api/uploads` dan `private-uploads` tidak tercatat di git.
- 19 file spec di API, ditambah 95 tes yang lulus pada pemeriksaan sebelumnya.
- CI `quality.yml` mencakup typecheck web dan API, budget aset, tes SEO, tes API, serta build keduanya.
- `npm audit`: 0 kerentanan setelah naik ke Next.js 16.5.1.
- Struktur API per modul (`orders`, `catalog`, `lapidary`, dst.) konsisten.
- Dokumen keputusan (`docs/adr/`) dan `GLOSSARY.md` sudah ada.

## 4. Rekomendasi bertahap

**Tahap 1 — Cepat dan aman (±1 jam, tanpa risiko ke produksi)**
1. Hapus 6 branch yang sudah merged (lokal dan remote). Periksa `backup/pre-deploy-main` dulu.
2. Hapus `@modelcontextprotocol/sdk` dari `package.json` bila memang tidak dipakai.
3. Perbaiki tautan `PROJECT-PLAN.md` di dokumen arsip.
4. Tambah `README.md` singkat: menjalankan lokal, struktur folder, deploy, tautan ke `AGENTS.md`/`DEPLOY-COOLIFY.md`.
5. Tambah `.editorconfig` dan Prettier (format saja, tanpa mengubah kode lama sekaligus).

**Tahap 2 — Merapikan repo (±½ hari)**
6. Pindahkan `reports/` dan `outputs/` keluar dari git (`git rm --cached`, masukkan ke `.gitignore`, simpan salinan di luar repo atau di penyimpanan lain). Gabungkan konsep `output/`, `outputs/`, `reports/` jadi satu aturan.
7. Konversi PNG besar di `public/images/editorial` dan `lapidary` ke WebP/AVIF, hapus varian yang tidak dirujuk. Targetnya turun ke sekitar 120 MiB agar budget longgar.
8. Pasang ESLint (config bawaan Next) di CI, awalnya sebagai peringatan.

**Tahap 3 — Perlu keputusan Anda (berisiko, tidak bisa diurungkan mudah)**
9. **Tulis ulang riwayat git** (`git filter-repo`) untuk membuang video lama dan `reports/`/`outputs/`. Pack bisa turun dari 515 MB ke sekitar 100 MB. Konsekuensinya semua hash commit berubah, semua clone dan branch harus dibuat ulang, dan Coolify perlu dikonfigurasi ulang. Jangan dilakukan tanpa cadangan penuh dan persetujuan eksplisit.
10. Pecah file raksasa bertahap, mulai dari yang paling sering diubah: `admin.css` per halaman, `shipping/page.tsx` per bagian, `i18n.ts` per bahasa. Jangan sekaligus; lakukan saat menyentuh fitur terkait.

## 5. Batasan audit

- Tidak menguji login, checkout sampai pembayaran, maupun unggah.
- Cek "tidak terpakai" untuk gambar di `public/` belum dilakukan per file (butuh pencocokan ke semua rujukan, termasuk data di database), jadi daftar varian yang bisa dihapus di langkah 7 harus diverifikasi dulu.
- Tidak menjalankan Lighthouse atau uji performa; audit ini soal kerapihan, bukan kecepatan.
