Task: Implementasikan perbaikan database lifecycle dan reduksi clutter visual mobile.

File target:
- `js/db.js`
- `js/app.js`
- `index.html`
- `css/custom.css`
- `sw.js`

1. Refactor Database Init & Reset (`js/db.js`):
   - Hapus pengecekan `transactions.length === 0` untuk auto-seed data dummy.
   - Gunakan kunci `localStorage`: `kasflow_initialized`.
   - Logika init:
     ```javascript
     const isInitialized = localStorage.getItem('kasflow_initialized') === 'true';
     if (!isInitialized) {
       // Seed pertama kali install saja
       seedInitialData();
       localStorage.setItem('kasflow_initialized', 'true');
     }
     ```
   - Pisah fungsi di `DB`:
     * `DB.clearAllData()`: Set `transactions = []`, `savings = []`, reset budget limits ke default bersih, simpan ke `localStorage`, `kasflow_initialized` tetap `'true'`. Tidak ada suntik dummy.
     * `DB.seedDemoData()`: Timpa data dengan paket transaksi demo lengkap, simpan, return status sukses.

2. Update Tampilan Empty State & Settings UI (`js/app.js`, `index.html`):
   - Di `js/app.js` render transaksi: Jika `transactions.length === 0`, render elemen empty state presisi:
     * Icon dompet kosong / tanda tambah halus.
     * Judul: "Belum Ada Catatan Transaksi".
     * Subjudul: "Ketuk tombol + di bawah untuk mencatat pemasukan atau pengeluaran pertama Anda."
     * Tampilan bersih, tidak error, saldo total Rp 0.
   - Di `index.html` tab/modal Setelan (Bagian "Zona Bahaya" / "Danger Zone"):
     * Tombol Utama (Merah/Destructive): `Hapus Semua Data (Mulai dari Rp 0)`. Klik memicu konfirmasi dialog native `confirm()`. Jika ya: panggil `DB.clearAllData()`, refresh UI & grafik ke 0, tutup modal, toast info.
     * Tombol Sekunder (Subtle Border / Ghost): `Isi Data Contoh (Mode Demo)`. Klik memicu konfirmasi. Jika ya: panggil `DB.seedDemoData()`, refresh UI, toast info.

3. Reduksi Slop & Duplikasi Tombol Mobile (`index.html`, `css/custom.css`):
   - Cari kontainer 3 tombol aksi di dalam Hero Card Saldo (`Suara`, `Struk`, `+ Catat` manual).
   - Beri class `hidden md:flex` agar disembunyikan di HP (< 768px). Desktop tetap tampil normal. Di HP, kontrol utama terpusat pada Center FAB (+) di Bottom Bar.
   - Baris item transaksi mobile: Pastikan pembungkus judul & kategori memakai `min-w-0 flex-1`.
   - Nama transaksi: pasang class `truncate block max-w-full font-medium`.
   - Meta tanggal & badge kategori: `truncate text-xs text-zinc-400`.
   - Jumlah nominal di sisi kanan: `shrink-0 text-right font-mono font-semibold`. Pastikan tidak terdesak atau turun baris.

4. Cache Busting (`sw.js`):
   - Ubah string cache version di `sw.js` (contoh: `const CACHE_NAME = 'kasflow-v1.1.0';`).
   - Pastikan service worker trigger skipWaiting dan claim client agar pembaruan instan di HP pengguna.

5. Verifikasi & Self-check:
   - Tes klik Hapus Semua Data: pastikan list transaksi kosong, saldo Rp 0, dan refresh halaman TIDAK memunculkan data dummy lagi.
   - Tes klik Isi Data Contoh: pastikan data demo muncul kembali.
   - Tes viewport mobile (< 768px): Hero card saldo bersih tanpa 3 tombol duplikat, baris transaksi tampil rapi 2 baris truncate.