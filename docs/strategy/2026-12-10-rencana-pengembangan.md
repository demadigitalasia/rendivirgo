# Rencana Pengembangan Website RENDI VIRGO

**Versi:** 2.0 · **Tanggal:** 10 Desember 2026
**Status:** Draf untuk disetujui pemilik. Fase 1–2 sudah merge ke `main` (PR #2) dan live. Fase 3a–3b plus blok homepage sudah di branch `feat/trust-fixes-open-wholesale` (commit `1eb91f3`, `ea0c5ee`), belum merge/deploy.
**Dokumen pasangan:** [Arah bisnis](2026-12-10-arah-pengembangan-bisnis.md) · [Audit desain](../audits/2026-12-10-audit-desain-dan-rekomendasi.md) · [Diagnosis trafik](../audits/2026-12-08-traffic-diagnosis.md)
**Arsip (tidak dipakai):** `docs/redesign/2026-12-10-hallform-design-spec.md`, `docs/redesign/2026-12-10-website-repositioning-plan.md`

---

## Daftar isi
1. Keputusan pemilik dan prinsip
2. Kondisi website hari ini
3. Struktur situs dan navigasi
4. Homepage
5. Halaman lini baru: Dial & Precision
6. Halaman lini baru: Architectural & Interior
7. Sistem permintaan (inquiry) dan sampel
8. Wholesale: katalog terbuka, harga tersembunyi
9. Shop dan data produk
10. Perbaikan kepercayaan (dari audit)
11. Komponen dan gaya
12. SEO dan konten
13. Analitik
14. Mobile dan aksesibilitas
15. Tahapan kerja, file, dan ukuran pekerjaan
16. Uji terima (QA)
17. Keputusan yang masih dibutuhkan

---

## 1. Keputusan pemilik dan prinsip

### 1.1 Keputusan (10 Des 2026)
| # | Keputusan |
|---|---|
| 1 | **Tidak mengganti tampilan** dengan referensi Framer. Desain yang ada dikembangkan (hijau tua `#123C2F`, ivory `#F7F4EE`, bronze `#B38A55`, judul serif). |
| 2 | Menambah dua lini: **Dial & Precision** dan **Architectural & Interior** ([arah bisnis §5–6](2026-12-10-arah-pengembangan-bisnis.md)). |
| 3 | **Katalog wholesale tetap tampil.** Harga tersembunyi. "Add to cart" meminta login. |
| 4 | **Harga wholesale hanya terlihat setelah akun disetujui admin.** |
| 5 | Logo datar dan favicon disetujui (`assets/branding/concepts/2026-12-10-flat-logo/`), **belum dipasang**. |

### 1.2 Prinsip
1. **Pakai komponen yang sudah ada.** Setiap fitur baru dicari dulu padanannya (kartu wholesale, halaman lapidary, form kontak, hero CMS) sebelum membuat yang baru.
2. **Admin dulu, kode kemudian.** Yang bisa diatur dari admin (slide hero, testimoni, menu) diatur di sana.
3. **Tidak ada angka atau klaim tanpa bukti.** Spesifikasi, MOQ, dan waktu produksi diisi setelah diuji studio. Sampai itu, halaman memakai kalimat "dikonfirmasi per permintaan".
4. **EN dan ID lengkap** untuk semua teks baru.
5. **Tidak merusak yang berjalan:** cart, checkout, wholesale, lapidary, Etsy, POS.

---

## 2. Kondisi website hari ini

Ringkasan dari [audit 10 Des](../audits/2026-12-10-audit-desain-dan-rekomendasi.md):

| Area | Baik | Masalah |
|---|---|---|
| Identitas | Hijau–ivory–bronze konsisten, serif berkarakter | Logo 3D mengilap kurang tajam di ukuran kecil |
| Homepage | Hero kuat, ada kontrol jeda | Testimoni tampaknya data contoh; foto moss agate tanpa stok; kategori kosong; ±5.800 px panjang |
| Shop | Filter, urutan, jumlah koleksi | 258 produk hanya 71 nama unik; 22 asal "-" |
| Produk | Mobile rapi, tanpa geser horizontal | Teks sangat kecil; tanpa foto skala |
| Wholesale | Dua jalur jelas di `/wholesale` | `/wholesale/finished` tertutup total untuk tamu |
| Lini baru | — | Belum ada pintu masuk |
| Analitik | Tag Google terpasang | Tidak ada event konversi (lihat diagnosis 8 Des) |

---

## 3. Struktur situs dan navigasi

### 3.1 Peta situs setelah perubahan
```
/                               Homepage (dikembangkan)
/shop, /shop/[kategori]/[slug]  Collection retail (tetap, perbaikan data)
/materials                      BARU · ringkasan dua lini
  /materials/dial-precision     BARU · Lini A
  /materials/architectural      BARU · Lini B
/wholesale                      Tetap (dua jalur)
  /wholesale/finished           DIUBAH · katalog terbuka, harga tersembunyi
  /wholesale/rough              Tetap
  /wholesale/checkout           Tetap
/lapidary/...                   Tetap
/contact                        Tetap (+ pilihan topik)
/about-us, /blog, /faq, ...     Tetap
```
Semua halaman baru juga punya versi `/id/...` mengikuti pola lokal yang ada.

### 3.2 Menu utama
**Sekarang (8 item):** Home · Shop ▾ · Wholesale · Lapidary · About Us · Journal · Contact · Account

**Usulan (8 item):**
```
Home · Shop ▾ · Materials ▾ · Wholesale · Lapidary · About · Journal · Contact      [🔍] [♡] [👤] [🛍]
```
- **Materials ▾** berisi: Dial & Precision · Architectural & Interior · *Lihat semua*.
- **Account** pindah menjadi ikon, sehingga jumlah teks di menu tetap.
- Label ID: Beranda · Belanja · Material · Wholesale · Lapidary · Tentang · Jurnal · Kontak.

**Catatan teknis:** menu diatur dari admin (`/admin/content/navigation`), tetapi targetnya terbatas pada route key yang dikenal (`home`, `shop`, `wholesale`, `about`, `journal`, `contact`, `account`). Perlu menambah route key `materials`, `materialsDial`, `materialsArchitectural` di:
- `lib/navigation.ts` (`storefrontRoutes`, `NavigationRouteKey`, `navigationRouteOptions`)
- `api/src/content/navigation.service.ts` (`ROUTE_PATHS`, menu default)
- `components/site-header.tsx` (ikon Account; menu mobile)

### 3.3 Footer
Tambah kolom **"For makers & designers"**: Dial & Precision · Architectural · Wholesale · Custom cutting.

### 3.4 Pita atas
Sekarang: *Authentic Indonesian Stones — Worldwide Shipping*. Usulan bergantian (ganti tiap ±5 detik, bisa dijeda):
1. Authentic Indonesian stones · Worldwide shipping
2. New: precision-cut stone for watch dials and inlay →
3. Trade buyers: apply for wholesale pricing →

---

## 4. Homepage

### 4.1 Urutan sekarang dan usulan
| # | Sekarang | Usulan | Perubahan |
|---|---|---|---|
| 1 | Hero slider (4 slide) | Hero slider | Isi slide diganti (§4.2). **Lewat admin, tanpa kode** |
| 2 | Trust bar | Trust bar | Teks disesuaikan (§4.3) |
| 3 | "A little piece of earth" | **"Materials for makers & designers"** (BARU) | Blok lama digabung ke cerita pemilik |
| 4 | Kategori | Featured Stones | Produk naik ke atas |
| 5 | Featured Stones | Kategori | **Hanya kategori dengan produk** |
| 6 | Cerita pemilik | Cerita pemilik | Ditambah 2–3 kalimat dari blok "A little piece of earth" |
| 7 | Testimoni | Testimoni | **Hanya testimoni nyata**; jika kosong section hilang (sudah otomatis) |
| 8 | Journal | Journal | Tetap |
| 9 | Penutup "Your next discovery awaits" | Penutup dua tombol | "Shop the collection" + "Request samples" |

Perkiraan panjang turun dari ±5.800 px ke ±4.800 px pada lebar 1024.

**Catatan implementasi (10 Des):** blok "Materials for makers & designers" sudah ada di branch (`ea0c5ee`) dan ditaruh **setelah Featured Stones**, bukan sebelum kategori, agar produk retail tetap lebih dulu. Pindahkan ke posisi 3 hanya setelah data konversi mendukung.

### 4.2 Slide hero
Diatur di **Admin → Content → Home** (editor hero). Skema slide sudah mendukung gambar, teks EN/ID, dua tombol, dan kartu produk/info.

| # | Eyebrow | Judul (EN) | Judul (ID) | Tombol utama | Tombol kedua | Foto |
|---|---|---|---|---|---|---|
| 1 | Indonesian stone | Nature's art. *Yours to discover.* | Karya alam. *Temukan milik Anda.* | Explore the collection → `/shop` | Our story → `/about-us` | **Ganti** moss agate dengan stok nyata (Indo agate / fossil coral) |
| 2 | For watchmakers & makers | Stone, *cut to size.* | Batu, *dipotong sesuai ukuran.* | Dial & precision → `/materials/dial-precision` | Request a sample kit | Wafer/irisan tipis dari studio **[perlu foto]** |
| 3 | For interiors | Indonesian stone *for spaces.* | Batu Indonesia *untuk ruang.* | Architectural → `/materials/architectural` | Request samples | Objek/slab petrified wood atau palm root **[perlu foto]** |
| 4 | Trade & studio | Wholesale and *custom cutting.* | Wholesale dan *potong custom.* | Wholesale → `/wholesale` | Custom cutting → `/lapidary` | Foto bench lapidary (sudah ada) |

Slide 2 dan 3 **baru diaktifkan setelah fotonya ada**. Jangan memakai gambar AI atau stok foto untuk produk yang belum ada.

### 4.3 Trust bar
| Sekarang | Usulan EN | Usulan ID |
|---|---|---|
| Authentic Indonesian Stones | Indonesian stone, documented origin | Batu Indonesia, asal tercatat |
| Worldwide Shipping | Tracked worldwide shipping | Pengiriman internasional terlacak |
| Selected with care | Cut in our own studio | Dipotong di studio sendiri |

"Documented origin" hanya dipakai setelah asal 22 produk "-" dilengkapi.

### 4.4 Blok baru: "Materials for makers & designers"
**Tujuan:** pintu masuk ke dua lini baru tanpa mengganggu pembeli retail.

**Tata letak:** memakai pola kartu `/wholesale` (`components/wholesale-routes.tsx`, `rough-materials.css`): eyebrow, judul, satu kalimat, dua kartu bergambar.

| | Kartu 1 | Kartu 2 |
|---|---|---|
| Label gambar | 01 / DIAL & PRECISION | 02 / ARCHITECTURAL & INTERIOR |
| Eyebrow | For watchmakers, knifemakers & jewellers | For interior designers, villas & hotels |
| Judul | Dial & Precision | Architectural & Interior |
| Isi (EN) | Thin, calibrated slices of Indonesian agate, jasper and petrified wood, cut in our studio for dials, scales and inlay. | Slabs, objects and statement pieces in palm root, petrified wood and agate, sampled before you specify. |
| Isi (ID) | Irisan tipis terkalibrasi dari agate, jasper, dan fosil kayu Indonesia, dipotong di studio kami untuk dial, pegangan pisau, dan inlay. | Slab, objek, dan karya unggulan dari palm root, fosil kayu, dan agate, dengan sampel sebelum Anda memilih. |
| Fakta kecil | Sample kits · Small batches | Designer sample box · Made to order |
| Tombol | Explore dial & precision → | Explore architectural → |

Judul blok (EN/ID): **"Materials for makers & designers." / "Material untuk perajin dan desainer."**
Kalimat pembuka: *"Beyond the collection, we cut Indonesian stone to your specification."* / *"Selain koleksi, kami memotong batu Indonesia sesuai spesifikasi Anda."*

### 4.5 Kategori
- Tampilkan hanya kategori dengan `productCount > 0`. Data ini **sudah ada** di API `/api/categories`.
- Saat ini berarti: Cabochons (189) · Decoration stones (34) · Pair (29) · Slab (6).
- Tambahkan jumlah produk kecil di bawah nama kategori.
- File: `components/home-content.tsx` (filter), `app/(storefront)/page.tsx`.

### 4.6 File yang terdampak
`components/home-content.tsx` · `components/owner-story.tsx` · `lib/i18n.ts` · `app/(storefront)/page.tsx` · komponen baru `components/home-materials.tsx` (memakai CSS kartu wholesale) · isi slide hero lewat admin.

---

## 5. Halaman lini baru: Dial & Precision

**URL:** `/materials/dial-precision` · `/id/materials/dial-precision`
**Pola:** halaman Lapidary (`components/lapidary/pages.tsx`, `LapidaryLanding`): hero hijau dengan foto, intro, kartu, proses.

### 5.1 Susunan section
| # | Section | Isi | Komponen asal |
|---|---|---|---|
| 1 | Hero | Eyebrow "DIAL & PRECISION", judul, 1–2 kalimat, tombol "Request a sample kit" + "Talk to us on WhatsApp", foto wafer | `lapidary-hero` |
| 2 | Untuk siapa | 3 kartu: Watch brands & dialmakers · Knifemakers · Pens, cufflinks & jewellery | `lapidary-card-grid` |
| 3 | Yang kami potong | Tabel format: blank & scales (A1), dial wafer (A2). Kolom: bentuk, ukuran, ketebalan, status ("Available" / "Tested on request") | Baru: `SpecTable` sederhana |
| 4 | Material | 4–6 kartu material dengan foto close-up, asal, sifat singkat, tautan ke produk/rough terkait | Kartu produk yang ada |
| 5 | Proses | 4 langkah: Brief & drawing → Sample → Batch → Packing & shipping | `lapidary-process` |
| 6 | Sample kit | Isi kit, cara meminta, gratis/berbayar (sesuai keputusan pemilik) | Blok info |
| 7 | FAQ | 5–6 pertanyaan (§5.3) | Accordion FAQ yang ada |
| 8 | Form permintaan | Form §7 dengan topik "Dial & Precision" terpilih | Form baru §7 |

### 5.2 Draf teks utama
**Hero (EN):**
> **Stone, cut to size.**
> Thin, calibrated slices of Indonesian agate, jasper and petrified wood, cut in our own lapidary studio for watch dials, knife scales and inlay. Small batches, documented origin, sampled before you commit.

**Hero (ID):**
> **Batu, dipotong sesuai ukuran.**
> Irisan tipis terkalibrasi dari agate, jasper, dan fosil kayu Indonesia, dipotong di studio lapidary kami sendiri untuk dial jam, pegangan pisau, dan inlay. Batch kecil, asal tercatat, ada sampel sebelum Anda memesan.

**Tabel format (contoh struktur; angka diisi setelah uji):**
| Format | Bentuk | Ukuran | Ketebalan | Status |
|---|---|---|---|---|
| Blank | Bulat / persegi | **[setelah uji]** | **[setelah uji]** | Tersedia untuk sampel |
| Knife scales | Pasangan serasi | Sesuai gambar | **[setelah uji]** | Tersedia untuk sampel |
| Dial wafer | Bulat | Ø 28–38 mm **[konfirmasi]** | **[setelah uji]** | Dalam pengujian |

### 5.3 FAQ awal
1. What sizes and thicknesses can you cut? → Lihat tabel; ukuran lain berdasarkan permintaan.
2. Do you supply finished dials? → Belum. Kami memasok batu; pelat dasar dan penempelan oleh pembuat dial.
3. What is the minimum order? → **[setelah keputusan]**
4. How consistent is colour between pieces? → Batu alam bervariasi; kami mengelompokkan per grade dan bisa memotong dari satu blok.
5. How long does a sample take? → **[setelah uji]**
6. How do you ship and what about import duties? → Kurir terlacak; bea masuk ditanggung pembeli sesuai aturan negara tujuan.

### 5.4 SEO
- Title (EN): *Stone Dial Blanks & Precision-Cut Agate | RENDI VIRGO* (≤ 60 karakter)
- Description: *Thin, calibrated Indonesian agate, jasper and petrified wood for watch dials, knife scales and inlay. Small batches, sample kits available.*
- Kata kunci sasaran: stone dial material, agate dial blank, stone knife scales, jasper inlay blank, Indonesian agate slices.
- Structured data: `Organization` + `Service`; **tanpa harga**.

---

## 6. Halaman lini baru: Architectural & Interior

**URL:** `/materials/architectural` · `/id/materials/architectural`

### 6.1 Susunan section
| # | Section | Isi |
|---|---|---|
| 1 | Hero | Eyebrow "ARCHITECTURAL & INTERIOR", judul, kalimat, tombol "Request a designer sample box" + WhatsApp, foto objek/slab nyata |
| 2 | Untuk siapa | Interior designers · Villa & hospitality · Furniture & décor stores |
| 3 | Yang bisa dibuat | Tiga tingkat dari arah bisnis §6.2: objek & aksen (tersedia), slab & meja (berdasarkan permintaan), panel backlit (dalam pengembangan) |
| 4 | Material | Petrified wood, palm root, agate, jasper: foto, asal, kekerasan, tembus cahaya ya/tidak, perawatan |
| 5 | Galeri | Foto benda jadi **dari studio sendiri**. Kosong = section disembunyikan |
| 6 | Proses | Sample box → Specification → Production → Crating & delivery |
| 7 | FAQ | Ukuran maksimal, finishing, backlit, pemasangan (oleh kontraktor proyek), pengiriman domestik/ekspor, perawatan |
| 8 | Form permintaan | Topik "Architectural" terpilih |

### 6.2 Draf teks utama
**EN:**
> **Indonesian stone for spaces.**
> Palm root, petrified wood and agate from across Indonesia, cut and finished for interiors, villas and hospitality. Hold the samples before you specify.

**ID:**
> **Batu Indonesia untuk ruang.**
> Palm root, fosil kayu, dan agate dari berbagai daerah di Indonesia, dipotong dan difinishing untuk interior, villa, dan hospitality. Pegang sampelnya sebelum Anda memilih.

### 6.3 Mata uang dan bahasa
- Proyek domestik: form menyediakan pilihan IDR. Halaman ID ditulis untuk desainer Indonesia, bukan terjemahan kaku.
- Tidak ada harga di halaman. Harga per proyek melalui penawaran.

### 6.4 SEO
- Title: *Petrified Wood & Agate Slabs for Interiors | RENDI VIRGO*
- Kata kunci: petrified wood slab Indonesia, palm root slab, agate slab for interior, batu fosil kayu untuk interior, slab batu alam Bali.

---

## 7. Sistem permintaan (inquiry) dan sampel

### 7.1 Masalah dengan form kontak sekarang
Form kontak (`components/contact-form.tsx` → `POST /api/contact` → model `Message`) hanya punya nama, email, telepon, subjek, isi. Untuk B2B dibutuhkan data terstruktur dan status yang bisa diikuti.

### 7.2 Pilihan
| Opsi | Cara | Untung | Rugi |
|---|---|---|---|
| A. Tambah topik ke form kontak | Dropdown topik; detail ditulis di isi pesan | Cepat (S) | Data tidak terstruktur, sulit dilacak |
| **B. Model baru `MaterialInquiry`** (saran) | Tabel baru + halaman admin, memakai pola Lapidary Request | Data rapi, status, lampiran | Sedang (M) |

### 7.3 Field form (opsi B)
| Field | Tipe | Wajib | Catatan |
|---|---|---|---|
| Line | Pilihan: Dial & Precision / Architectural / Wholesale / Other | Ya | Terpilih otomatis sesuai halaman |
| Name, Email | Teks | Ya | |
| Company / brand | Teks | Tidak | |
| Website / Instagram | URL | Tidak | Membantu menilai keseriusan |
| Country | Pilihan (komponen negara yang ada) | Ya | |
| Request type | Sample kit / Quotation / Question | Ya | |
| Format & size | Teks | Tidak | Mis. "Ø 36 mm wafer" |
| Quantity | Rentang: 1–10 / 10–50 / 50–250 / 250+ | Tidak | |
| Material preference | Pilihan ganda | Tidak | |
| Target date | ASAP / 1–3 bulan / 3–6 bulan / Belum tahu | Tidak | |
| Currency | USD / IDR | Tidak | IDR untuk proyek domestik |
| Attachments | Gambar/PDF, maks 5 file | Tidak | **Pakai jalur upload privat lapidary** (bukan folder publik) |
| Message | Teks panjang | Ya | |
| Shipping address for sample | Teks | Jika minta kit | |
| Honeypot + rate limit | — | — | Pola yang sama dengan form kontak |

### 7.4 Alur status (admin)
`New → Qualified → Sample sent → Quoted → Won / Lost`
- Admin: halaman daftar dengan filter lini dan status, catatan internal, tombol balas email.
- Email otomatis ke pembeli ("kami menerima permintaan Anda") dan ke admin, memakai outbox email yang ada.
- Tautan WhatsApp dengan ringkasan permintaan (pola Rough Materials).

### 7.5 File yang terdampak
`api/prisma/schema.prisma` (+ migrasi) · `api/src/inbox/` atau modul baru `api/src/inquiries/` · `app/admin/(dashboard)/messages` atau halaman admin baru · komponen form baru `components/material-inquiry-form.tsx` · `lib/i18n.ts`.

---

## 8. Wholesale: katalog terbuka, harga tersembunyi

### 8.1 Kondisi sekarang (kode)
- `/wholesale/finished` (`components/wholesale-store.tsx`) memanggil `GET /api/wholesale/catalog`.
- `WholesaleController` (`api/src/orders/orders.controller.ts`) menolak semua permintaan tanpa `wholesaleAccess` (401/403).
- Tamu melihat panel "Sign in / Create account". Tidak ada produk yang terlihat.
- Halaman `noindex`. Tidak ada di sitemap.
- Minimum order: **$300 atau 100 keping** (`wholesale.minimumSubtotalUsd`, `wholesale.minimumPieces`).

### 8.2 Perilaku baru
| Pengunjung | Produk | Harga | Tombol di kartu | Saat diklik | Checkout |
|---|---|---|---|---|---|
| Tamu | Tampil | "Sign in to see wholesale price" | **Add to order** | Ke `/account/login?next=/wholesale/finished?product=<slug>` | Tidak |
| Login, belum mengajukan | Tampil | "Apply for wholesale access to see price" | Add to order | Panel/form pengajuan (komponen `WholesaleApplication` yang ada) | Tidak |
| Login, menunggu persetujuan | Tampil | "Your application is under review" | Add to order (nonaktif tampilan) | Pesan status | Tidak |
| Ditolak | Tampil | "Access not approved" + alasan | — | Tautan edit pengajuan | Tidak |
| **Disetujui** | Tampil | **Tampil** | Add to order | Masuk cart wholesale | Ya |

Banner di atas katalog berubah sesuai status (memakai teks `t.wholesaleAccess` yang ada) dan menampilkan minimum order hanya untuk yang disetujui.

### 8.3 Desain API
**Endpoint baru:** `GET /api/wholesale/catalog/public` (tanpa login, `@Public()`, rate limit seperti katalog lain).

**Yang dikirim:**
```
id, slug, name, sku, categorySlug, categoryName, stoneType, origin, tone,
description, condition, unit, imageUrl, available (boolean),
variants: [{ id, name, sku, available }]
```
**Yang TIDAK dikirim:** `wholesalePrice`, `wholesaleFromPrice`, `wholesalePiecesPerUnit`, jumlah stok persis, `weightGram`.

**Aturan:**
- Filter yang diizinkan: kategori, jenis batu, asal, ketersediaan, pencarian.
- **Filter dan urutan harga ditolak** (urutan saja sudah membocorkan harga relatif).
- Endpoint lama `GET /api/wholesale/catalog` tetap untuk yang disetujui, tanpa perubahan.
- `minimums`, `quote`, `orders` tetap terkunci.
- Produk dengan SKU `DEMO-WH-*` dan produk tanpa foto **dikecualikan** dari endpoint publik.
- Cache publik singkat (mis. 60 detik) agar ringan.

### 8.4 Perubahan frontend
- `wholesale-store.tsx`: tidak lagi berhenti di layar akses. Selalu menampilkan katalog. Memilih endpoint publik atau privat berdasarkan status.
- `WholesaleCard`: varian tanpa harga di labelnya untuk yang belum disetujui; tombol mengikuti tabel §8.2.
- Panel filter: blok "Wholesale from price" disembunyikan untuk yang belum disetujui; opsi urut harga dihapus.
- **Simpan niat:** slug produk + varian disimpan di `sessionStorage` sebelum ke login. Setelah login dan disetujui, kartu produk itu disorot. Login/daftar sudah mendukung parameter `next` (dibatasi ke path internal).
- Logout: cart wholesale dikosongkan (perilaku `clearCart("wholesale")` yang ada dipertahankan).

### 8.5 SEO
- Hapus `robots: noindex` di `app/(storefront)/wholesale/finished/page.tsx`.
- Tambahkan `/wholesale/finished` ke `app/sitemap.ts`.
- Konten halaman dirender di server agar terbaca Google (sekarang semuanya client-side).
- Structured data `ItemList` tanpa `offers`/harga.
- Title: *Wholesale Indonesian Agate & Jasper Cabochons | RENDI VIRGO*.

### 8.6 Keamanan
- Uji otomatis: respons endpoint publik **tidak mengandung** kata `wholesalePrice` atau angka harga.
- Uji: akun belum disetujui memanggil `quote`/`orders` langsung → 403.
- Tinjau log rate limit setelah rilis.

### 8.7 File yang terdampak
`api/src/orders/orders.controller.ts` · `api/src/orders/orders.service.ts` · `api/src/orders/wholesale-catalog-price.ts` · `api/src/orders/dto/wholesale-catalog-query.dto.ts` · `components/wholesale-store.tsx` · `components/wholesale-navigation.tsx` · `app/(storefront)/wholesale/finished/page.tsx` · `app/sitemap.ts` · `lib/i18n.ts` · tes baru di `api/src/orders/`.

### 8.8 Sebelum dibuka ke publik
Cek isi katalog wholesale dengan akun yang disetujui: jumlah produk, foto, deskripsi, produk demo. **Belum bisa saya lihat tanpa akun.**

---

## 9. Shop dan data produk

### 9.1 Nama produk
| Sekarang | Usulan pola | Contoh |
|---|---|---|
| Indo Agate (28×) | `[Material] [Bentuk] Cabochon · [ukuran] mm` | Indo Agate Oval Cabochon · 32×24 mm |
| Palm Root Agate (15×) | sama | Palm Root Agate Teardrop · 28×18 mm |
| Fossil Coral Agate | sama | Fossil Coral Agate Freeform · 30×22 mm |

Dimensi sudah ada di 256/258 produk, jadi nama bisa dibuat otomatis lewat **skrip satu kali** yang hasilnya ditinjau di admin. Slug lama dipertahankan atau di-redirect 301 (pola commit `9a4a817`).

### 9.2 Data yang dilengkapi
| Data | Sekarang | Cara |
|---|---|---|
| Asal | 22 produk "-" | Isi manual di admin |
| Kekerasan Mohs | 2/258 | Isi per jenis batu (agate/jasper ±6,5–7) lewat impor massal |
| Foto skala | Tidak ada | Foto kedua dengan penggaris; mulai dari produk wholesale dan unggulan |
| Tembus cahaya (backlit) | Tidak ada field | Tambah tag atau field boolean untuk lini B |

### 9.3 Kartu produk
- Ukuran tampil di kartu (mis. "32 × 24 mm"), karena pembeli ingin cepat membandingkan.
- Label kecil "Also available wholesale" untuk produk yang `sellInWholesale = true`, menuju katalog wholesale (tanpa harga wholesale).

---

## 10. Perbaikan kepercayaan (dari audit)

| # | Masalah | Tindakan | Siapa | Ukuran |
|---|---|---|---|---|
| P0 | Testimoni tampaknya data contoh (sama dengan `api/prisma/seed.ts`) | Jika bukan dari pembeli nyata: nonaktifkan di **Admin → Content → Testimonials** | Pemilik | Menit |
| P1 | Foto moss agate tanpa stok | Ganti foto hero slide 1, blok "A little piece of earth", banner wholesale | Pemilik (foto) + admin | S |
| P1 | Kategori kosong di homepage | Filter `productCount > 0` (§4.5) | Dev | S |
| P1 | Wholesale tertutup | §8 | Dev | M |
| P2 | Nama berulang, asal kosong | §9 | Dev + pemilik | M |
| P3 | Teks terlalu kecil di mobile | Naikkan ukuran minimum label ke 12 px | Dev | S |
| P3 | Tombol chat menutupi konten | Geser saat footer/tombol beli terlihat; perkecil di mobile | Dev | S |
| P3 | Headline hero mulai transparan | Judul langsung terlihat; animasi hanya pada elemen pendukung | Dev | S |

**Ganti testimoni dengan yang nyata:** ambil dari ulasan Etsy atau pembeli langsung (dengan izin), dan tautkan ke produk atau order bila memungkinkan.

---

## 11. Komponen dan gaya

Tidak ada sistem desain baru. Tambahan kecil yang tetap memakai token yang ada (`--forest`, `--ivory`, `--bronze`, `--line`, font display serif):

| Komponen | Fungsi | Dasar |
|---|---|---|
| `HomeMaterials` | Blok dua kartu di homepage | Kartu `/wholesale` |
| `MaterialLineHero` | Hero halaman lini | `lapidary-hero` |
| `SpecTable` | Tabel format & ukuran | Tabel baru, gaya garis tipis `--line` |
| `MaterialCard` | Kartu material (foto, asal, sifat) | Kartu produk |
| `MaterialInquiryForm` | Form §7 | Form kontak + custom order lapidary |
| `PriceGate` | Pengganti harga di kartu wholesale | Baru, kecil |
| `AnnouncementRotator` | Pita atas bergantian | Pita atas yang ada |

**Logo:** pasang logo datar di header/footer dan favicon baru saat fase 3 (sudah disetujui, menunggu perintah).

---

## 12. SEO dan konten

### 12.1 Halaman dan kata kunci
| Halaman | Kata kunci utama | Kata kunci pendukung |
|---|---|---|
| `/materials/dial-precision` | stone dial material | agate dial blank, stone knife scales, jasper inlay |
| `/materials/architectural` | petrified wood slab Indonesia | palm root slab, agate slab interior, batu fosil kayu |
| `/wholesale/finished` | wholesale agate cabochons | Indonesian cabochons bulk, jasper cabochons wholesale |
| `/wholesale/rough` | Indonesian rough agate bulk | petrified wood rough wholesale |

### 12.2 Artikel journal (2 per bulan)
1. How stone watch dials are made, and what makes a stone suitable
2. Indonesian palm root agate: origin, pattern and uses
3. Petrified wood in interiors: finishes, care and backlighting
4. Choosing stone knife scales: stability, matching and thickness
5. Agate vs jasper for inlay work
6. How to order wholesale cabochons from Indonesia (minimums, shipping, duties)

Setiap artikel menautkan ke halaman lini terkait. Tidak menulis angka teknis yang belum diuji.

### 12.3 Teknis
- Halaman baru masuk `app/sitemap.ts`, dengan `hreflang` EN/ID.
- Meta description unik per halaman.
- Gambar dengan `alt` deskriptif (material, bentuk, asal).

---

## 13. Analitik

Diagnosis 8 Des mencatat belum ada event konversi. Event yang dipasang bersamaan dengan fitur baru:

| Event | Dipicu saat | Parameter |
|---|---|---|
| `view_line` | Membuka halaman lini | `line` |
| `generate_lead` | Form permintaan terkirim | `line`, `request_type` |
| `request_sample` | Request type = sample kit | `line` |
| `click_whatsapp` | Klik WhatsApp | `page`, `line` |
| `wholesale_gate` | Tamu/belum disetujui klik Add to order | `state` |
| `wholesale_apply` | Pengajuan wholesale terkirim | — |
| `add_to_cart`, `begin_checkout`, `purchase` | Alur belanja yang ada | standar GA4 |

Tandai `generate_lead`, `wholesale_apply`, dan `purchase` sebagai **key event** di GA4.

---

## 14. Mobile dan aksesibilitas
- Ukuran teks minimum 12 px untuk label, 16 px untuk isi.
- Area sentuh minimum 44×44 px untuk tombol.
- Tombol chat WhatsApp tidak menutupi tombol "Add to cart" atau form.
- Form permintaan: satu kolom di mobile, label di atas input, pesan error per field.
- Semua animasi baru mengikuti `prefers-reduced-motion`.
- Kontras: teks bronze hanya di latar gelap; di ivory memakai hijau tua.

---

## 15. Tahapan kerja, file, dan ukuran pekerjaan

Ukuran: **S** ≤ 1 hari · **M** 2–4 hari · **L** 5+ hari (perkiraan kerja dev, belum termasuk menunggu aset/keputusan).

| Fase | Pekerjaan | Ukuran | Butuh dari pemilik | Hasil |
|---|---|---|---|---|
| **0 · Admin (tanpa kode)** | Nonaktifkan testimoni contoh; perbaiki asal "-"; stok rough sebenarnya | — | Waktu admin | Situs lebih jujur hari ini |
| **1 · Kepercayaan** | Kategori kosong, teks kecil, tombol chat, headline hero | S–M | Foto pengganti moss agate | Audit P1–P3 selesai |
| **2 · Wholesale terbuka** | §8 lengkap + tes | M–L | Cek isi katalog wholesale | Tamu bisa melihat katalog |
| **3 · Fondasi lini baru** | Route key & menu, halaman `/materials`, form + model inquiry, admin inquiry, event GA4, logo datar | L | Keputusan §17 | Pintu masuk B2B |
| **4 · Isi lini** | Halaman Dial & Architectural dengan teks dan foto nyata | M | Foto, hasil uji studio | Halaman siap dipromosikan |
| **5 · Homepage** | Blok materials, urutan baru, slide hero 2–3, pita atas | M | Foto lini | Homepage baru |
| **6 · Data produk** | Skrip nama, Mohs, foto skala, label wholesale di kartu | M | Tinjau hasil skrip | Shop lebih rapi |
| **7 · Konten** | 2 artikel per bulan | Berjalan | Bahan & foto | SEO |

**Ketergantungan:** fase 4–5 menunggu hasil uji studio dan foto dari arah bisnis §5.2 dan §6. Fase 0–3 bisa dikerjakan sekarang.

Semua pekerjaan dilakukan di repo lokal lalu ditinjau. Deploy ke produksi hanya atas persetujuan pemilik.

---

**Status fase 1 (10 Des 2026):** sudah merge ke `main` melalui PR #2 dan live. Masih manual di admin produksi: nonaktifkan 3 testimoni contoh dan ganti foto moss agate di slide hero.

---

**Status fase 2 (10 Des 2026):** sudah merge ke `main` melalui PR #2 dan live (`/wholesale/finished` terbuka, ada di sitemap). Sebelum membuka lebih jauh: cek isi katalog wholesale produksi (produk tanpa foto dan SKU `DEMO-WH-` otomatis disembunyikan dari publik). Akun uji lokal: `tmp/wholesale-demo-accounts.txt`; batalkan data uji dengan `cd api && node ../tmp/wholesale-local-demo.cjs --revert`.

---

**Status fase 3a (10 Des 2026):** selesai, sudah di-push ke branch `feat/trust-fixes-open-wholesale`; belum merge/deploy. Sudah ada: route key `materials`, menu Materials (desktop & mobile), kolom footer "For makers & designers", halaman `/materials`, `/materials/dial-precision`, `/materials/architectural`, logo datar + favicon, entri sitemap, JSON-LD `Service`, event GA4 `view_line`/`click_whatsapp`, dan prefill topik di form kontak.

**Status fase 3b (10 Des 2026):** selesai, sudah di-push ke branch `feat/trust-fixes-open-wholesale`; belum merge/deploy. Model `MaterialInquiry` + media privat, endpoint publik dengan honeypot/rate limit, form di kedua halaman lini, halaman admin dengan status/catatan/quote + balas email, email pembeli + admin, event GA4 `generate_lead`/`request_sample`, dan migrasi `20261210170000_material_inquiries`.

**Catatan 3b:** email dikirim langsung lewat `EmailService` (bukan antrean outbox); bila Resend belum dikonfigurasi, inquiry tetap tersimpan dan kegagalan email dicatat di log. Model dipisahkan dari `LapidaryRequest` dan `Message`; alasannya di `docs/adr/0002-material-inquiries.md`.

**Status fase 5 (10 Des 2026):** blok "Materials for makers & designers" di homepage dan pita atas bergantian (3 pesan, jeda 5 detik, tombol jeda, hormati `prefers-reduced-motion`) selesai di branch; trust bar sudah diperbarui. Slide hero 2–3 dan penggabungan blok "A little piece of earth" ke cerita pemilik belum dikerjakan (butuh foto/keputusan).

**Status fase 6 (10 Des 2026):** sebagian selesai di branch `feat/trust-fixes-open-wholesale`, belum merge/deploy. Kartu produk menampilkan dimensi (`L × W × H mm`) dan label "Also available wholesale" tanpa harga. Skrip `npm run products:audit` menghasilkan dua laporan: usulan nama dan celah data. Pratinjau dan penerapan nama tersedia di **Admin → Products → Product names**; slug tidak berubah. Nama **belum diterapkan** (menunggu tinjauan); 22 asal kosong, 256 Mohs kosong, 2 dimensi kosong, dan foto skala masih menunggu tinjauan/pemilik.

---

## 16. Uji terima (QA)

### Umum
- [ ] Semua teks baru tersedia EN dan ID.
- [ ] Tidak ada angka spesifikasi, MOQ, atau waktu yang belum diuji.
- [ ] Tidak ada foto produk yang tidak benar-benar dijual atau dibuat.
- [ ] Cart, checkout, wholesale checkout, lapidary request, Etsy sync tetap berjalan.
- [ ] Desktop (1440, 1024), tablet (768), mobile (375).

### Wholesale
- [ ] Respons API publik tanpa harga wholesale (tes otomatis).
- [ ] Filter/urut harga ditolak untuk tamu.
- [ ] Tamu → Add to order → login → kembali ke produk yang sama.
- [ ] Akun belum disetujui: quote/order via API → 403.
- [ ] Akun disetujui: alur sama seperti sebelumnya.
- [ ] Produk demo tidak tampil di katalog publik.
- [ ] Halaman terindeks (tanpa `noindex`), ada di sitemap.

### Inquiry
- [ ] Form terkirim, tersimpan, email ke pembeli dan admin.
- [ ] Lampiran tersimpan privat, tidak bisa diakses publik.
- [ ] Spam: honeypot dan rate limit bekerja.
- [ ] Event `generate_lead` tercatat di GA4.

### Homepage
- [ ] Hanya kategori berisi produk yang tampil.
- [ ] Section testimoni hilang jika tidak ada testimoni aktif.
- [ ] Headline hero terbaca tanpa menunggu animasi.

---

## 17. Keputusan yang masih dibutuhkan

| # | Pertanyaan | Saran | Untuk fase |
|---|---|---|---|
| 1 | ~~Kapan harga wholesale terlihat?~~ | **Diputuskan: setelah disetujui admin** | 2 |
| 2 | Harga per kg Rough Materials (sekarang publik): sembunyikan juga? | Biarkan publik (pembeli ton perlu patokan) | 2 |
| 3 | Produk yang sama punya harga retail di Shop: tidak masalah? | Tidak masalah; harga wholesale lebih rendah per jumlah | 2 |
| 4 | Testimoni di homepage: nyata atau contoh? | Nonaktifkan jika contoh | 0 |
| 5 | Nama menu lini baru: "Materials"? | "Materials" (singkat, cocok untuk dua lini) | 3 |
| 6 | Form permintaan: opsi A (cepat) atau B (model baru)? | B | 3 |
| 7 | Sample kit gratis atau berbayar? | Gratis untuk calon yang lolos seleksi | 4 |
| 8 | Foto apa yang sudah ada untuk dial dan arsitektur? | — | 4–5 |
| 9 | Pasang logo datar sekarang atau bersama fase 3? | Bersama fase 3 | 3 |
