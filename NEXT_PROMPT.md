Tugas: Implementasikan Fase 4 (Analitik Chart.js, Modul Celengan Target, Backup Ekspor/Impor CSV/JSON, Dark Mode).

Aturan kode: Utamakan vanilla JS + native browser APIs. Minimal diff. Jangan sentuh `ai_brain.py`, `BOSS_IDEA.md`, `/tmp/wait_for_brain.sh`.

Langkah teknis:

1. `index.html`:
   - Tambah Chart.js CDN v4 (`https://cdn.jsdelivr.net/npm/chart.js`).
   - Ubah tab Analitik (`#tab-analytics`):
     - Canvas chart 1: Bar/Line Chart tren Arus Kas (Pemasukan vs Pengeluaran per bulan / rentang waktu).
     - Canvas chart 2: Doughnut Chart proporsi pengeluaran per kategori.
     - Ringkasan KPI: Rasio tabungan (%) dan pengeluaran terbesar.
   - Tambah tab / card baru "Celengan Target" (Savings Goal):
     - Daftar target impian (nama target, nominal target, terkumpul, deadline).
     - Hitungan otomatis: rekomendasi nabung harian/mingguan (`Math.ceil((target - current) / sisa_hari)`).
     - Tombol top-up cepat modal setor tabungan (mengurangi saldo utama atau mencatat mutasi).
     - Tombol tambah target baru.
   - Update tab Pengaturan (`#tab-settings`):
     - Bagian "Manajemen Data": Tombol "Ekspor CSV Transaksi" dan "Backup JSON".
     - Input file picker tersembunyi untuk "Restore Data JSON" dengan validasi schema & konfirmasi alert sebelum replace.
     - Toggle switch "Mode Gelap (Dark Mode)".

2. `js/db.js`:
   - Tambah state key `kasflow_goals` untuk Celengan Target.
   - Metode CRUD Celengan: `getGoals()`, `saveGoal(goal)`, `depositGoal(id, amount)`, `deleteGoal(id)`.
   - Fungsi agregasi analitik:
     - `getMonthlyCashflow(months = 6)`: array label bulan, total pemasukan, total pengeluaran.
     - `getCategoryBreakdown()`: aggregate pengeluaran per kategori.
   - Fungsi ekspor/impor:
     - `exportTransactionsToCSV()`: format RFC 4180 dengan header `Tanggal,Jenis,Kategori,Nominal,Keterangan`, trigger download via Blob URL native.
     - `exportBackupJSON()`: bundle transaksi, budget limit, dan goals ke file JSON.
     - `importBackupJSON(jsonString)`: parsing, validasi struktur array, update LocalStorage, trigger refresh UI.

3. `js/analytics.js` (buat baru):
   - Inisialisasi & update instance Chart.js secara dinamis saat data transaksi berubah.
   - Support render bersih tanpa memori bocor (panggil `chart.destroy()` sebelum re-render).
   - Penyesuaian warna chart otomatis saat Dark Mode aktif.

4. Dark Mode handling (`js/app.js` & `css/custom.css`):
   - Pasang logic toggle class `dark` di `document.documentElement`.
   - Simpan state di `localStorage.getItem('kasflow_theme')`.
   - Beri styling Tailwind `dark:` yang proporsional pada card, header, bottom nav, dan modal.

5. `js/test.js`:
   - Tambah runnable unit test:
     - Validasi kalkulasi nabung harian Celengan Target.
     - Validasi fungsi generate CSV (format baris, delimiter koma, escape quote).
     - Validasi agregasi monthly cashflow.

6. Update `REPORT.md` dan `ROADMAP.md` centang seluruh checklist Fase 4 yang selesai.