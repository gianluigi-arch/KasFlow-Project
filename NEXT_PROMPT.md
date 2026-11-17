Lakukan perombakan antarmuka KasFlow sesuai standar Consumer Fintech terkini.
PERINGATAN: DILARANG ubah ID elemen HTML atau event listener JS aktif (`app.js`, `db.js`, `voice.js`, `ocr.js`, `analytics.js`). DILARANG sentuh `ai_brain.py`, `BOSS_IDEA.md`, `/tmp/wait_for_brain.sh`.

1. Riset Design System:
- Baca panduan `.agents/skills/ui-ux-pro-max/SKILL.md` dan `.agents/skills/design-system/SKILL.md`.
- Periksa dataset pendukung jika ada (`.agents/skills/ui-ux-pro-max/data/ui-reasoning.csv`, `colors.csv`, `typography.csv`) untuk kategori *Personal Finance / Fintech*.

2. Tipografi & Nominal Tabular:
- Update `<head>` di `index.html`: Muat font Google: `Plus Jakarta Sans` (weights: 500, 600, 700, 800) untuk headings & balance values; `Inter` (weights: 400, 500, 600) untuk UI body.
- Set font family di Tailwind / `css/app.css`.
- Tambahkan aturan CSS: seluruh nominal saldo, pengeluaran, pemasukan Rupiah wajib pakai `font-variant-numeric: tabular-nums` agar sejajar vertikal.

3. Mobile Ergonomics (< 768px):
- Bottom Navigation Bar:
  * Posisi fixed bawah (`bottom-0 left-0 right-0 z-40 bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md border-t border-slate-800`).
  * 4 tombol navigasi utama + 1 Tombol Aksi Menonjol (Center FAB) di tengah (`-translate-y-5 shadow-lg shadow-emerald-500/30 rounded-full h-14 w-14 bg-emerald-500 text-white flex items-center justify-center`).
  * FAB memunculkan menu aksi cepat / trigger modal transaksi (Voice, OCR, Manual).
  * Area sentuh minimal 44px - 48px. Padding bawah aman `pb-safe` / `pb-4`.
- Mobile Bottom Sheet (Modal Drawers):
  * Pada layar HP (`< 768px`), modal-modal (`#modal-expense`, `#modal-voice`, `#modal-ocr`, `#modal-budget`, `#modal-savings`) muncul dari bawah layaknya bottom drawer (`fixed inset-x-0 bottom-0 rounded-t-3xl max-h-[90vh] overflow-y-auto transform transition-transform`).
  * Pada Desktop (`>= 768px`), pertahankan modal terpusat di tengah layar (`md:relative md:rounded-2xl md:max-w-lg md:inset-auto md:m-auto`).
  * Backdrop click tetap berfungsi menutup modal tanpa merusak class `.modal-hidden`.

4. Desktop Bento Composition (>= 1024px):
- Pertahankan sidebar kiri navigasi dan top bar sticky.
- Rombak grid konten utama menjadi Bento Grid modern:
  * Kiri Atas: Hero Card Saldo Utama, Quick Actions, dan metrik kas bulan ini.
  * Kanan Atas: Ringkasan mini-chart / budget limits indicator interaktif.
  * Bawah: Tabel/list riwayat transaksi dengan date grouping visual jelas, badge kategori elegan, dan tombol aksi per baris yang lega.
- Pertahankan efek Dark Mode dot-grid, ambient glow, spotlight kursor (`pointer-events-none`), serta switch toggle Dark/Light mode tetap berfungsi normal.

5. Service Worker Cache Bump:
- Di `sw.js`, ubah nama cache (misal `kasflow-v4` -> `kasflow-v5`) agar browser client memuat layout baru secara instan.

6. Verifikasi & Tes:
- Buka local server / curl / python test script.
- Verifikasi tidak ada runtime error JS pada browser console.
- Pastikan modal input manual, voice modal, OCR modal, budget setting, dan export data berfungsi 100% normal.