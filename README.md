# RENDI VIRGO

Toko online batu semi-mulia (rendivirgo.com): storefront Next.js 16 + API NestJS (Prisma, PostgreSQL).

## Struktur

| Folder | Isi |
|---|---|
| `app/` | Halaman Next.js: `(storefront)` untuk publik, `admin` untuk dashboard, `api` untuk route proxy |
| `components/` | Komponen React (storefront, `admin/`, `checkout/`, `lapidary/`, `materials/`) |
| `lib/` | Helper frontend: i18n, SEO, katalog, analytics, `mcp/` |
| `api/` | Backend NestJS per modul (`orders`, `catalog`, `lapidary`, `payments`, dll.) dan skema Prisma |
| `public/` | Aset statis (dibatasi 200 MiB oleh `npm run check:asset-budget`) |
| `assets/` | Materi sumber: logo, gambar hasil generate (tidak ikut di-serve) |
| `scripts/` | Skrip bantu: SEO, katalog, gambar lapidary, Instagram |
| `docs/` | Dokumentasi: `adr/`, `audits/`, `features/`, `archive/` (dokumen lama) |
| `agent-workspaces/` | Brief kerja agen (sales, sosial media) |

Istilah domain ada di [GLOSSARY.md](GLOSSARY.md). Aturan untuk agen AI ada di [AGENTS.md](AGENTS.md).

## Menjalankan lokal

```bash
npm install && npm --prefix api install
cp api/.env.example api/.env      # isi variabel yang diperlukan
npm run db:migrate && npm run db:seed
npm run dev:all                   # web :3000, API :4000
```

## Pemeriksaan sebelum push

```bash
npm run typecheck
npm run check:asset-budget
npm run test:seo
npm test                          # tes API
npm run build
```

CI (`.github/workflows/quality.yml`) menjalankan hal yang sama plus typecheck dan build API.

## Deploy

Push ke `main` di GitHub, lalu Coolify (VPS) membangun ulang. Langkah lengkap: [DEPLOY-COOLIFY.md](DEPLOY-COOLIFY.md).
