# Arah Pengembangan Bisnis RENDI VIRGO

**Versi:** 2.0 · **Tanggal:** 10 Desember 2026
**Status:** Arah disetujui pemilik. Eksekusi belum dimulai.
**Dokumen pasangan:** [Rencana pengembangan website](2026-12-10-rencana-pengembangan.md) · [Audit desain](../audits/2026-12-10-audit-desain-dan-rekomendasi.md) · [Diagnosis trafik](../audits/2026-12-08-traffic-diagnosis.md)

> **Cara membaca dokumen ini.** Angka yang berasal dari data (katalog, API, kode) diberi sumber. Angka dari riset web adalah sinyal pasar, bukan kepastian. Hal yang belum diketahui ditulis **[PERLU DATA]**, dan tidak boleh diisi dengan tebakan sebelum dipakai untuk harga atau klaim publik.

---

## Daftar isi
1. Ringkasan eksekutif
2. Kondisi RENDI VIRGO hari ini
3. Mengapa berubah: kondisi pasar
4. Peta lini bisnis
5. Lini A: Dial & Precision Material
6. Lini B: Architectural & Interior
7. Lini yang sudah ada: perannya setelah perubahan
8. Operasional, sumber bahan, dan ekspor
9. Pemasaran dan penjualan
10. Target dan KPI
11. Risiko dan mitigasi
12. Keputusan dan data yang dibutuhkan dari pemilik
13. Sumber

---

## 1. Ringkasan eksekutif

RENDI VIRGO sekarang menjual batu Indonesia (terutama cabochon agate dan jasper) ke kolektor dan perajin, mayoritas pasar AS. Pasar ini jenuh, persaingan harga ketat, dan biaya kirim paket kecil ke AS naik sejak de minimis $800 dicabut.

**Keputusan:** tetap menjalankan bisnis yang ada, dan menambah dua lini B2B yang memakai aset yang sudah dimiliki, yaitu material khas Indonesia dan studio lapidary sendiri:

| Lini | Satu kalimat | Kenapa sekarang |
|---|---|---|
| **A. Dial & Precision** | Irisan batu tipis dan presisi untuk microbrand jam, pembuat pisau, pena, dan perhiasan | Stone dial sedang tren dan pemasoknya sedikit. Nilai per gram jauh di atas cabochon |
| **B. Architectural & Interior** | Slab, panel, dan benda besar dari petrified wood, palm root, dan agate untuk desainer interior, villa, dan hotel | Satu proyek setara ratusan cabochon. Pasar domestik (Bali/Jakarta) tidak terkena tarif AS |

**Prinsip pelaksanaan:**
1. **Uji kecil dulu, baru investasi.** Setiap lini dimulai dengan sample kit atau portofolio dan target respons yang terukur.
2. **Jual yang benar-benar bisa dibuat.** Spesifikasi (ketebalan, ukuran, toleransi) dipublikasikan hanya setelah diuji studio.
3. **Website dikembangkan, bukan diganti.** Desain yang ada dipertahankan, ditambah pintu masuk untuk dua lini baru.

**90 hari pertama (ringkas):**

| Bulan | Lini A | Lini B | Website |
|---|---|---|---|
| 1 | Uji kemampuan potong tipis, buat 3 sample kit | Inventaris bahan besar, cari 1–2 mitra | Perbaikan kepercayaan, katalog wholesale terbuka |
| 2 | Kirim kit ke 20–30 calon pembeli | Portofolio 5–10 benda, kontak 20 studio interior | Halaman lini A & B + form permintaan |
| 3 | Order percobaan pertama | Penawaran proyek pertama | Hero & homepage, mulai konten SEO |

---

## 2. Kondisi RENDI VIRGO hari ini

### 2.1 Katalog publik (API `rendivirgo.com/api/products`, 10 Des 2026)

| Ukuran | Nilai | Catatan |
|---|---|---|
| Produk tayang | 258 | Semua tercatat tersedia |
| Per kategori | Cabochons 189 · Decoration stones 34 · Pair 29 · Slab 6 | Kategori Rough dan Specimen tidak punya produk publik |
| Jenis batu | Agate 167 · Jasper 54 · Calsilica 15 · Fossil 8 · lainnya < 3 | Sangat bergantung pada agate |
| Asal | Sumatra 120 · Banten 38 · Jawa Barat 22+8 · Jawa Tengah 17 · Sulawesi 7 · Bali 6 · tidak diisi 22 | |
| Harga retail | Min $28 · median $38 · maks $1.958 | 227 produk di $30–80 |
| Nama unik | 71 dari 258 | "Indo Agate" 28×, "Print Stone Jasper" 15×, "Palm Root Agate" 15× |
| Ukuran (dimensi) | 256 dari 258 terisi | Data yang bagus |
| Kekerasan Mohs | 2 dari 258 | Hampir kosong. Dibutuhkan lini A dan B |
| Video | 3 | |

**Temuan penting:** keenam "slab" di katalog berukuran 50–105 mm dengan tebal 6–9 mm. Itu **slab lapidary kecil**, bukan slab arsitektur. Artinya **lini B belum punya stok sama sekali** dan harus dibangun dari sumber bahan.

### 2.2 Bahan rough massal (API `/api/rough-materials`)
11 material tayang dengan harga $4,2–22/kg (contoh: Sumatran Agate $5, Agatized Petrified Wood $10, Bumble Bee $22). Semua tercatat **2.000 kg tersedia**. Angka yang seragam ini kemungkinan pengisian default. **[PERLU DATA]** stok sebenarnya per material.

Material ini adalah **calon bahan baku lini A dan B**, terutama agatized petrified wood, Sumatran agate, picture jasper, dan fossil coral.

### 2.3 Aset yang sudah dimiliki
| Aset | Status | Dipakai untuk |
|---|---|---|
| Studio lapidary + sistem Lapidary Request (estimasi, progress, invoice) | Berjalan | Inti lini A; custom order lini B |
| Sistem wholesale (pengajuan, persetujuan admin, minimum $300 atau 100 pcs, checkout) | Berjalan | Pembeli dial/inlay skala kecil bisa dilayani di sini |
| Katalog rough massal (min 2 ton, maks 2 material, inquiry) | Berjalan | Pasokan bahan untuk pabrik slab |
| Integrasi Etsy, POS workshop | Berjalan | Retail tetap |
| Website EN/ID, blog, admin konten | Berjalan | Pintu masuk lini baru |
| Jaringan pemasok di Jawa/Sumatra | **[PERLU DATA]** | Sumber bahan besar lini B |

### 2.4 Trafik dan kanal (ringkasan [diagnosis 8 Des](../audits/2026-12-08-traffic-diagnosis.md))
- Domain baru (±21 Sep 2026). Google belum percaya, posisi rata-rata 11,5.
- Pengunjung manusia nyata dari AS diperkirakan 20–30 dalam ±17 hari data.
- Kanal hidup satu-satunya: Facebook. Belum ada event konversi yang terukur.
- **Konsekuensi:** lini B2B baru **tidak bisa mengandalkan trafik website**. Penjualan awal harus lewat outreach langsung. Website berfungsi sebagai bukti kredibilitas dan tempat mengirim permintaan.

---

## 3. Mengapa berubah: kondisi pasar

### 3.1 Masalah di pasar yang sekarang
- **Persaingan sangat padat:** ±5,2 juta listing "cabochon" di Etsy, sekitar 40% pesaing dari India. Permintaan pencarian stabil, tidak tumbuh. *(RankHero)*
- **Biaya kirim ke AS:** pembebasan bea $800 (de minimis) ditangguhkan untuk semua negara, termasuk kiriman pos. Setiap paket kecil kena bea dan biaya proses. *(IndoShipGlobal, DHL)*
- **Tarif AS untuk Indonesia simpang siur:** ada sumber yang menyebut tarif dasar 19% (perjanjian Jan 2026), ada yang menyebut tarif IEEPA dibatalkan pengadilan. Batu lepas disebut sebagian sumber dikecualikan. **Wajib dicek ke customs broker sebelum menetapkan harga ekspor.**

### 3.2 Peluang lini A
- Stone dial menjadi salah satu tren jam terbesar 2025–2026. Lebih dari 50 model baru dengan dial mineral di paruh pertama 2026. Microbrand (Baltic, Anders & Co, Makoto, Nodus) menjual di kisaran ±$600 dengan red agate, jasper, onyx. *(Wallpaper, Gear Patrol, SCMP)*
- **Cara dial batu dibuat:** batu dipotong jadi silinder, diiris tipis, ditipiskan (lapping) dengan abrasif bertahap, dipoles, lalu ditempel ke pelat dasar kuningan. Lapisan batunya umumnya **0,20–0,50 mm** dengan tebal total dial ±0,8 mm. Batu sering pecah saat dipotong, dipoles, atau dipasang jarum, jadi **rendemen (yield) adalah masalah utama**. *(Horopedia, Time+Tide)*
- **Implikasi:** pembuat dial membutuhkan pemasok batu yang konsisten warnanya, stabil, dan mau melayani batch kecil. Celah yang realistis untuk RENDI VIRGO adalah **memasok bahan yang sudah dikalibrasi**, bukan membuat dial jadi.

### 3.3 Peluang lini B
- Panel agate dan onyx backlit serta petrified wood dipakai di hotel mewah, lobi, dan restoran, dan mulai masuk ke rumah. Antolini meluncurkan koleksi Precioustone dengan petrified wood (Jun 2026). Satu panel premium bisa ±$13.000. *(Dezeen, Livingetc, Artemest)*
- **Cara panel backlit dibuat:** irisan atau nodul agate disatukan dengan resin bening. Untuk backlit, pakai kaca atau akrilik bening, bukan backing fiberglass yang menghalangi cahaya. Contoh konstruksi komersial: batu + kaca 5 mm + resin 1,5 mm = tebal ±14,5 mm, format 2.400×1.200 mm. *(ForU Stone, Dynamic Stone Tools, ArchiPro)*. **Ini butuh peralatan dan keahlian yang belum tentu dimiliki studio.** Lihat §6.3.
- Pemasok petrified wood Indonesia sudah ada (Bogor, Sukabumi, Yogyakarta, Bali), kebanyakan menjual furnitur dan slab bulat. Pembeda RENDI VIRGO harus **presisi, dokumentasi, dan layanan ke desainer**, bukan harga.

---

## 4. Peta lini bisnis

| | Collection (retail) | Wholesale | Rough massal | Lapidary custom | **A. Dial & Precision** | **B. Architectural** |
|---|---|---|---|---|---|---|
| Pembeli | Kolektor, perajin | Toko, reseller | Pabrik, importir | Perajin, pemilik batu | Microbrand jam, pembuat pisau/pena | Desainer interior, villa, hotel, kontraktor |
| Produk | Cabochon, pair, slab kecil | Produk jadi dalam jumlah | Bongkah per ton | Jasa potong | Irisan tipis, blank, scales, inlay | Slab besar, panel, meja, aksen |
| Cara beli | Cart | Login + persetujuan + cart | Inquiry | Request + estimasi | Sample kit → penawaran → batch | Sampel → penawaran → proyek |
| Nilai per transaksi | Rendah ($28–80) | Menengah (≥ $300) | Tinggi | Menengah | Menengah–tinggi | Tinggi |
| Peran ke depan | Arus kas & SEO | Tetap, katalog dibuka | Tetap, jadi sumber bahan A/B | **Mesin produksi lini A** | **Pertumbuhan** | **Pertumbuhan** |

---

## 5. Lini A: Dial & Precision Material

### 5.1 Definisi produk (tiga tingkat)
Mulai dari tingkat yang paling mudah dibuat. Naik tingkat hanya setelah tingkat sebelumnya konsisten.

| Tingkat | Produk | Untuk siapa | Tingkat kesulitan |
|---|---|---|---|
| **A1 · Blank & scales** | Irisan rata ±1,5–3 mm: blank bulat/persegi, knife scales berpasangan, inlay pena & cufflink | Pembuat pisau, pena, perhiasan; pembuat dial yang menipiskan sendiri | Rendah (mirip slab kecil yang sudah dibuat) |
| **A2 · Dial wafer** | Cakram bulat terkalibrasi, sudah ditipiskan dan dipoles satu/dua sisi, siap ditempel ke pelat dasar | Microbrand dan pembuat dial | Tinggi (butuh lapping presisi, rendemen rendah) |
| **A3 · Dial laminasi** | Wafer sudah ditempel ke pelat kuningan | Microbrand tanpa pembuat dial sendiri | Sangat tinggi. **Tidak dikerjakan** tahun ini |

**Ukuran awal yang diuji (bukan janji ke pembeli):**
- Diameter wafer: 28 / 30 / 32 / 34 / 36 / 38 mm (ukuran dial umum, **[PERLU DATA]** konfirmasi ke 3–5 calon pembeli).
- Ketebalan A2: target 0,5 mm dulu, lalu 0,4 mm, lalu 0,3 mm.
- Knife scales: pasangan dari satu blok yang sama (motif serasi), ukuran mengikuti permintaan.

### 5.2 Uji kemampuan studio (wajib sebelum jualan)
| Uji | Cara | Lulus jika |
|---|---|---|
| Ketebalan minimum | Potong & lapping 20 cakram per material, ukur dengan mikrometer | ≥ 70% cakram mencapai target tanpa retak **[PERLU DATA: target akhir]** |
| Kerataan | Ukur di 5 titik per cakram | Selisih ≤ **[PERLU DATA]** mm |
| Diameter | Ukur dengan jangka sorong | Selisih ≤ **[PERLU DATA]** mm |
| Rendemen | Hitung cakram layak ÷ cakram dipotong | Dicatat per material (dasar harga) |
| Waktu kerja | Catat menit per cakram per tahap | Dasar harga |
| Konsistensi warna | Foto semua cakram di cahaya 5.000 K yang sama | Bisa dikelompokkan jadi grade |
| Stabilitas | Cek retak rambut, rongga, bagian rapuh | Material rapuh dicoret dari lini A |

**Alat yang mungkin dibutuhkan:** gergaji tipis, mesin lapping/flat lap, mikrometer, jangka sorong digital, kotak cahaya 5.000 K. **[PERLU DATA]** alat apa yang sudah ada di studio.

### 5.3 Kandidat material (dari stok yang sudah ada)
| Material | Sumber stok sekarang | Alasan dicoba | Catatan |
|---|---|---|---|
| Sumatran / Indo agate | 167 produk agate, rough $5/kg | Bahan paling banyak, warna beragam | Pilih yang motifnya rapat agar terlihat di diameter kecil |
| Palm root agate | 15 produk | Motif khas, cerita kuat | Cek rongga/pori |
| Agatized petrified wood | Rough $10/kg | Serat kayu unik, cocok untuk "story" | Cek retak sepanjang serat |
| Picture jasper Indonesia | Rough $7/kg | Opak, stabil | Cocok untuk scales |
| Fossil coral | 8 produk, rough $5/kg | Pola bunga sangat khas | Cek rongga |
| Print stone jasper | 15 produk | Pola grafis | |

### 5.4 Penawaran ke pembeli

**Sample kit (alat jualan utama):**
- 10–15 keping dari 5–6 material, masing-masing berlabel kode, material, asal, ukuran, ketebalan terukur, dan grade.
- Lembar spesifikasi 1 halaman: ukuran yang bisa dibuat, ketebalan teruji, toleransi teruji, MOQ, perkiraan waktu.
- Kartu harga terpisah (bisa diubah tanpa cetak ulang kit).
- Kemasan: kotak berlapis busa, keping dipisah, anti-gores.
- **Harga kit:** gratis untuk calon pembeli yang lolos seleksi, atau dijual dengan potongan dari order pertama. **[KEPUTUSAN PEMILIK]**

**Struktur harga (rumus, bukan angka):**

```
Harga per keping = (biaya bahan ÷ rendemen) + (menit kerja × tarif per menit)
                 + biaya QC & pengemasan + overhead per keping + margin
```

- Biaya bahan dihitung dari harga per kg × berat yang terpakai per keping.
- **Rendemen** dari uji §5.2. Inilah faktor terbesar: jika hanya 50% wafer yang layak, biaya bahan dan kerja per keping layak menjadi dua kali lipat.
- Harga bertingkat per jumlah, misalnya 10 / 50 / 100 / 250 keping. **[PERLU DATA]** angkanya setelah uji.
- Surcharge untuk pemilihan motif khusus (book-matched, warna seragam).

**Syarat dagang usulan:**
- MOQ awal kecil (mis. 10–20 keping per ukuran) untuk memudahkan percobaan.
- Pembayaran: deposit 50% saat order, sisanya sebelum kirim. Sample kit dibayar penuh jika tidak gratis.
- Waktu produksi diukur dari uji, bukan dijanjikan di depan.
- Kebijakan cacat: keping cacat diganti jika dilaporkan dengan foto dalam **[PERLU DATA]** hari.

### 5.5 Calon pembeli dan cara menjangkau
| Segmen | Contoh profil | Di mana dicari | Pesan utama |
|---|---|---|---|
| Microbrand jam | Brand dengan 1–3 rilis per tahun, sudah pernah atau ingin membuat stone dial | Instagram, Kickstarter, forum WatchUSeek, daftar microbrand di blog jam | Material Indonesia yang belum dipakai brand lain, batch kecil, dokumentasi asal |
| Pembuat dial (dialmaker) | Bengkel dial independen di Swiss, Jerman, Jepang, AS | LinkedIn, situs bengkel | Pasokan bahan terkalibrasi yang konsisten |
| Pembuat pisau custom | Pembuat pisau yang menjual pegangan eksotis | Instagram, forum BladeForums, Etsy | Scales serasi berpasangan dari satu blok |
| Pembuat pena & perhiasan | Penjual Etsy, studio perak | Etsy, Instagram | Inlay presisi dengan ukuran tetap |

**Langkah outreach:**
1. Susun daftar 50 calon (nama, situs, kontak, produk relevan, bukti memakai batu). Sudah ada pola daftar prospek di `agent-workspaces/sales/`.
2. Pesan pertama singkat: siapa kami, satu foto material, tawaran kit, tanpa harga.
3. Kirim kit ke yang membalas.
4. Tindak lanjut 7 dan 14 hari setelah kit diterima.
5. Catat semua di satu tabel (status, tanggal, catatan).

### 5.6 Target lini A
| Ukuran | 30 hari | 60 hari | 90 hari |
|---|---|---|---|
| Uji kemampuan selesai | ✓ | | |
| Sample kit siap | 3 kit | 10 kit | |
| Calon dihubungi | 20 | 50 | |
| Balasan serius | | ≥ 5 | |
| Kit terkirim | | ≥ 5 | |
| Order percobaan | | | ≥ 1 |

**Kapan berhenti atau mengubah arah:** jika setelah 50 kontak dan 10 kit tidak ada satu pun order percobaan dalam 120 hari, tanyakan langsung alasannya (harga, spesifikasi, kepercayaan), lalu putuskan: perbaiki, fokus ke A1 saja, atau hentikan.

---

## 6. Lini B: Architectural & Interior

### 6.1 Realita stok
Katalog sekarang **tidak punya** produk arsitektur. Slab yang ada adalah slab lapidary kecil (§2.1). Lini B harus dimulai dari **sumber bahan dan mitra**, bukan dari stok.

### 6.2 Definisi produk (bertahap)
| Tahap | Produk | Kebutuhan | Kapan |
|---|---|---|---|
| **B1 · Objek & aksen** | Bookend, coaster set, tray, pemberat kertas, slab dinding kecil (±20–40 cm), alas lampu | Studio sendiri | Bulan 1–3 |
| **B2 · Slab & meja** | Slab petrified wood/palm root besar, puncak meja, meja samping | Mitra pemotong slab besar + finishing | Bulan 2–6 |
| **B3 · Panel backlit** | Panel agate/onyx berbacking kaca atau akrilik | Mitra laminasi resin-kaca, uji cahaya | Setelah B2 berjalan |

**Kenapa B1 dulu:** bisa dibuat sekarang, dijual juga lewat retail/Etsy, dan dipakai sebagai portofolio untuk membuka percakapan dengan desainer.

### 6.3 Pertanyaan teknis yang harus dijawab sebelum menawarkan B2/B3
- Ukuran slab maksimal yang bisa dipotong sendiri atau oleh mitra? **[PERLU DATA]**
- Siapa mitra yang bisa melaminasi resin bening + kaca? Uji transmisi cahaya pada sampel, karena tiap resin berbeda.
- Siapa yang memasang di lokasi? **Saran:** RENDI VIRGO memasok material dengan panduan pemasangan. Pemasangan oleh kontraktor proyek.
- Pengemasan peti kayu untuk benda berat. Peti kayu ekspor perlu fumigasi/ISPM-15.

### 6.4 Penawaran ke pembeli
- **Kotak sampel desainer:** 5–8 potongan kecil (±10×10 cm) dari material yang tersedia, berlabel kode, asal, finishing, dan kemampuan backlit. Bisa dikirim ke studio di Jakarta/Bali dalam 1–3 hari.
- **Lembar spesifikasi per material:** asal, kekerasan, ukuran yang bisa dibuat, ketebalan, finishing (polished/honed/natural edge), backlit ya/tidak, perawatan.
- **Penawaran per proyek:** ukuran × jumlah, finishing, kemasan, ongkir, waktu. Harga per keping atau per m².
- **Mata uang:** IDR untuk proyek domestik, USD untuk ekspor.

**Struktur harga (rumus):**
```
Harga = bahan (per kg atau per blok) + potong + finishing + laminasi (jika ada)
      + kemasan + margin proyek ; ongkir & pemasangan terpisah
```

### 6.5 Calon pembeli dan cara menjangkau
| Segmen | Lokasi | Cara | Pesan |
|---|---|---|---|
| Studio desain interior | Jakarta, Bali, Surabaya | Instagram, LinkedIn, kunjungan langsung dengan kotak sampel | Material Indonesia yang unik, dengan dokumentasi dan sampel cepat |
| Developer & pengelola villa | Bali (Canggu, Uluwatu, Ubud), Lombok | Kunjungan, rekomendasi desainer | Aksen berkarakter lokal untuk villa premium |
| Hotel & restoran | Bali, Jakarta | Lewat desainer interiornya | Panel, meja bar, aksen lobi |
| Toko furnitur & dekor premium | Jakarta, Bali, ekspor | Pameran, marketplace B2B | B1 dalam jumlah |

**Target awal:** 20 studio interior, 10 developer villa dalam 60 hari, dengan kotak sampel untuk yang tertarik.

### 6.6 Target lini B
| Ukuran | 30 hari | 60 hari | 90 hari |
|---|---|---|---|
| Inventaris bahan besar + 1–2 mitra | ✓ | | |
| Produk B1 jadi (portofolio) | 5 | 10 | |
| Kotak sampel desainer | 2 | 5 | |
| Studio/developer dihubungi | 10 | 30 | |
| Permintaan penawaran | | ≥ 2 | ≥ 4 |
| Proyek pertama | | | ≥ 1 |

---

## 7. Lini yang sudah ada: perannya setelah perubahan

| Lini | Yang tetap | Yang berubah |
|---|---|---|
| **Collection (retail)** | Cart, checkout, Etsy | Perbaikan nama produk, data Mohs, foto skala. B1 ikut dijual di sini |
| **Wholesale** | Pengajuan & persetujuan admin, minimum $300/100 pcs | **Katalog terbuka, harga tersembunyi** sampai disetujui ([rencana §6](2026-12-10-rencana-pengembangan.md)) |
| **Rough massal** | Min 2 ton, inquiry | Stok kg diperbarui. Menjadi sumber bahan A/B |
| **Lapidary custom** | Alur request–estimasi–invoice | Menjadi mesin produksi lini A. Alur yang sama dipakai untuk commission dial |

---

## 8. Operasional, sumber bahan, dan ekspor

### 8.1 Data produk yang perlu dilengkapi
| Data | Kondisi | Untuk |
|---|---|---|
| Kekerasan Mohs | 2/258 | Lembar spesifikasi A/B |
| Asal | 22 produk "-" | Kepercayaan, SEO |
| Nama pembeda | 71 nama untuk 258 produk | Shop, SEO |
| Stok rough sebenarnya | Semua 2.000 kg | Penawaran A/B |
| Foto skala (penggaris) | Belum ada | Pembeli B2B |
| Kemampuan backlit (tembus cahaya) | Belum dicatat | Lini B |

### 8.2 Kontrol kualitas
- Setiap batch: foto semua keping di cahaya 5.000 K, ukur sampel acak, catat cacat.
- Grade sederhana: **A** (tanpa cacat, motif terpilih), **B** (cacat kecil tidak terlihat), **Reject**.
- Simpan catatan QC per order sebagai bukti jika ada keluhan.

### 8.3 Ekspor dan dokumen
- **Kode HS harus dipastikan**, karena salah kode = salah tarif. Batu semi mulia yang dikerjakan (wafer, cabochon) mungkin masuk **7103.99**. Slab dan panel bangunan/dekorasi mungkin masuk **6802.99** (bab 68 mengecualikan barang bab 71). Keputusannya tergantung bentuk dan penggunaan. **Minta binding ruling atau tanya customs broker.** *(US Census Ch. 68 notes, stonebusiness.us)*
- Surat keterangan asal (SKA/COO) untuk negara yang punya perjanjian dagang.
- Peti kayu: sertifikat fumigasi/ISPM-15.
- Barang berat (lini B) lebih efisien lewat kargo laut atau udara konsolidasi, bukan kurir paket.

### 8.4 Pembayaran
- B2B: transfer bank (T/T) atau PayPal untuk order kecil. Deposit 50% untuk produksi custom.
- Sistem invoice lapidary yang ada bisa dipakai untuk order lini A.

---

## 9. Pemasaran dan penjualan

### 9.1 Peran website
Website **bukan sumber pembeli utama** dalam 6 bulan pertama (§2.4). Fungsinya:
1. Bukti kredibilitas saat calon pembeli memeriksa setelah dihubungi.
2. Tempat mengirim permintaan sampel dan penawaran yang tercatat.
3. SEO jangka panjang untuk kata kunci B2B.

Rinciannya di [rencana pengembangan website](2026-12-10-rencana-pengembangan.md).

### 9.2 Kanal per lini
| Kanal | Lini A | Lini B | Collection |
|---|---|---|---|
| Outreach langsung (email, DM) | **Utama** | **Utama** | — |
| Instagram | Proses potong, close-up wafer | Benda jadi di ruangan | Produk |
| LinkedIn | Dialmaker, brand jam | Desainer, developer | — |
| Facebook | — | Grup properti Bali | **Utama** sekarang |
| Pinterest | — | Inspirasi interior | Produk |
| Etsy | Scales, inlay (A1) | Objek B1 | **Utama** |
| Pameran | Pameran jam/maker **[PERLU DATA]** | Pameran desain Jakarta/Bali **[PERLU DATA]** | Tucson (Feb) jika anggaran ada |

### 9.3 Konten
- Video pendek proses: dari bongkah ke wafer (sudah ada kemampuan produksi video di repo).
- Artikel blog per material: asal, sifat, cocok untuk apa.
- Studi kasus setelah order pertama (dengan izin pembeli).

---

## 10. Target dan KPI

### 10.1 Indikator utama
| KPI | Cara ukur | Target 90 hari | Target 6 bulan |
|---|---|---|---|
| Permintaan sampel (A+B) | Form website + catatan outreach | ≥ 10 | ≥ 30 |
| Order percobaan lini A | Catatan order | ≥ 1 | ≥ 5 |
| Proyek lini B | Catatan order | ≥ 1 | ≥ 3 |
| Pendapatan dari lini baru | Laporan | **[PERLU DATA]** | ≥ **[X]**% dari total |
| Rendemen wafer | Catatan QC | Diketahui per material | Naik ≥ 10 poin |
| Waktu respons ke permintaan | Admin inbox | ≤ 1 hari kerja | ≤ 1 hari kerja |
| Pengunjung organik | Search Console | Naik (dasar 8 Des) | Halaman lini masuk halaman 1 untuk ≥ 3 kata kunci |

### 10.2 Ritme evaluasi
- Mingguan: daftar outreach, sampel terkirim, permintaan baru.
- Bulanan: rendemen, biaya per keping, keputusan lanjut/ubah/berhenti per lini.

---

## 11. Risiko dan mitigasi

| Risiko | Dampak | Kemungkinan | Mitigasi |
|---|---|---|---|
| Rendemen wafer rendah, biaya terlalu tinggi | Tinggi | Tinggi | Uji dulu (§5.2), mulai dari A1, pilih material yang paling stabil |
| Spesifikasi tidak sesuai kebutuhan pembeli dial | Tinggi | Sedang | Tanya 3–5 calon pembeli **sebelum** membuat kit |
| Warna/motif tidak konsisten antar batch | Sedang | Tinggi | Sistem grade, foto per keping, batch dari satu blok |
| Lini B tanpa stok dan mitra | Tinggi | Tinggi | B1 dulu, cari mitra sebelum menawarkan B2/B3 |
| Barang pecah saat kirim | Sedang | Sedang | Kemasan uji jatuh, asuransi kiriman |
| Salah kode HS / tarif | Sedang | Sedang | Customs broker sebelum ekspor pertama |
| Klaim berlebihan di website | Tinggi (kepercayaan, hukum) | Sedang | Aturan klaim (§12), hanya angka terukur |
| Waktu pemilik terbagi ke terlalu banyak lini | Tinggi | Tinggi | Batas 90 hari dan kriteria berhenti per lini |
| Pesaing meniru material | Rendah | Sedang | Hubungan pembeli, dokumentasi, kecepatan layanan |

**Aturan klaim (tetap berlaku):** jangan klaim bersertifikat, ditambang sendiri, eksklusif, ethical sourcing, atau testimoni tanpa bukti. Toleransi dan ketebalan baru boleh dipublikasikan setelah diuji.

---

## 12. Keputusan dan data yang dibutuhkan dari pemilik

| # | Hal | Untuk |
|---|---|---|
| 1 | Alat yang ada di studio (gergaji tipis, lapping, mikrometer) | Uji §5.2 |
| 2 | Siapa yang mengerjakan uji dan berapa jam per minggu | Jadwal 90 hari |
| 3 | Stok rough sebenarnya per material | Harga & penawaran |
| 4 | Pemasok/mitra slab besar dan laminasi yang dikenal | Lini B |
| 5 | Sample kit gratis atau berbayar | §5.4 |
| 6 | Anggaran awal (alat, kit, ongkir sampel, pameran) | Rencana biaya |
| 7 | Target pendapatan lini baru dalam 6 bulan | KPI §10 |
| 8 | Customs broker yang dipakai | Kode HS, tarif |

### Ditunda (bukan dibuang)
Pasar aqeeq Teluk/Muslim, jasa potong white-label, live selling, langganan rough per lokalitas, gudang 3PL di AS. Ditinjau ulang setelah evaluasi 90 hari.

---

## 13. Sumber
- Tarif & de minimis: [DHL](https://www.dhl.com/discover/en-id/e-commerce-advice/shipping-guides-by-country/exporting-from-indonesia-to-the-us) · [Rapaport](https://rapaport.com/news/new-us-tariffs-include-diamonds-and-gemstones/) · [IndoShipGlobal](https://www.indoshipglobal.com/blog/shipping-from-indonesia-customs-and-duties-2026)
- Persaingan Etsy: [RankHero – cabochon](https://www.rankhero.com/keywords/cabochon)
- Stone dial (tren): [Wallpaper](https://wallpaper.com/watches-jewellery/stone-dial-watches) · [Gear Patrol](https://www.gearpatrol.com/watches/anders-and-co-ac2-volcan/) · [SCMP](https://www.scmp.com/magazines/style/luxury/watches/article/3350853/stone-age-how-watchmakers-rolex-chopard-and-biver-have-embraced-hardstone-dials-trend)
- Stone dial (pembuatan): [Horopedia](https://horopedia.org/stone-dials/) · [Time+Tide](https://timeandtidewatches.com/stone-dial-guide/) · [TAG Heuer](https://magazine.tagheuer.com/en/2024/12/16/the-art-of-tag-heuer-dial-finishes/)
- Panel backlit & interior: [Dezeen – Antolini](https://www.dezeen.com/2026/06/19/precioustone-collection-antolini-dezeen-showroom/) · [Livingetc](https://www.livingetc.com/ideas/backlit-stone) · [ForU Stone](https://forustone.com/how-backlit-blue-agate-slabs-transform-your-luxury-interior-designs) · [Dynamic Stone Tools](https://dynamicstonetools.com/blogs/news/resin-backed-stone-panels-ultra-thin-stone-handling-guide) · [ArchiPro](https://archipro.com.au/product/lamina-stone-backlit-decoration-panel-lamina-stone)
- Pemasok petrified wood Indonesia: [FossilEra](https://FossilEra.com/fossils-for-sale/indonesian-petrified-wood) · [JLC directory](https://www.jlconline.com/manufacturer/petrified-wood-indonesia-pt-shs/)
- Kode HS: [US Census Ch. 68](https://www.census.gov/foreign-trade/schedules/b/2021/c68.pdf) · [Stone Business](https://stonebusiness.us/?p=329)
- Data internal: API `rendivirgo.com/api/products`, `/api/rough-materials`, `/api/categories` (10 Des 2026); `api/src/orders/orders.service.ts` (minimum wholesale)
