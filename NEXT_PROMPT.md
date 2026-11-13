Bangun fondasi KasFlow Fase 1. Gunakan native web stack (HTML5, Tailwind CDN, ES6 Vanilla JS). Tanpa bundler, tanpa node_modules.

Struktur file:
```
/
├── index.html
├── manifest.json
├── sw.js
├── css/
│   └── custom.css
└── js/
    ├── app.js
    ├── db.js
    └── test.js
```

1. Data Store (`js/db.js`):
   - LocalStorage key: `kasflow_db_v1`.
   - Skema:
     ```json
     {
       "settings": { "currency": "IDR", "theme": "light" },
       "budgets": {
         "monthlyLimit": 5000000,
         "categories": {
           "Makan": 1500000,
           "Belanja Harian": 1000000,
           "Tagihan & Kuota": 500000,
           "Transportasi": 500000,
           "Pendidikan/Anak": 500000,
           "Lainnya": 1000000
         }
       },
       "transactions": [
         {
           "id": "tx_1700000000000",
           "type": "expense",
           "amount": 25000,
           "category": "Makan",
           "note": "Nasi Padang",
           "date": "2025-05-01"
         }
       ]
     }
     ```
   - Sediakan fungsi CRUD: `getDB()`, `saveDB(data)`, `addTx(tx)`, `deleteTx(id)`, `updateBudget(cat, limit)`.
   - Format rupiah helper: `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })`.

2. Layout & UI (`index.html` + `css/custom.css`):
   - Gunakan CDN Tailwind 3.x dan font Inter/Plus Jakarta Sans.
   - Mobile (< 768px):
     - Ringkasan saldo atas (Total Pemasukan, Pengeluaran, Sisa Saldo).
     - Bottom Navigation Bar tetap (sticky) di bawah: Home, Transaksi, Budget, Pengaturan.
     - FAB (+) di tengah bottom bar buka modal catat transaksi cepat.
   - Desktop (>= 768px):
     - Sidebar ringkas kiri atau top header rapi.
     - Grid multi-kolom: panel kiri form/transaksi, panel kanan ringkasan budget & kartu status.
   - Indikator Budget:
     - Progress bar per kategori.
     - Hijau: < 75%, Kuning/Oranye: 75% - 90%, Merah: > 90%.

3. Logika UI (`js/app.js`):
   - Render reaktif saat transaksi bertambah/hapus.
   - Form modal: tipe (Pengeluaran/Pemasukan), nominal (input format ribuan otomatis), kategori dropdown, tanggal (default hari ini), catatan.
   - Validasi input: nominal > 0, kategori wajib ada jika pengeluaran.
   - Render list transaksi terbaru dengan tombol hapus (konfirmasi native).
   - Panel edit budget bulanan dan batas per kategori.

4. PWA (`manifest.json` & `sw.js`):
   - `manifest.json`: `name: "KasFlow"`, `short_name: "KasFlow"`, `start_url: "/"`, `display: "standalone"`, `theme_color: "#10b981"`, `background_color: "#ffffff"`. Buat SVG icon inline atau file svg icon standar.
   - `sw.js`: Cache aset lokal dasar (`index.html`, `js/*`, `css/*`) agar bisa dibuka saat offline. Register di `app.js`.

5. Verifikasi Otomatis (`js/test.js`):
   - Jalankan fungsi `console.assert` sederhana saat startup:
     - Simpan data uji coba.
     - Hitung saldo masuk vs keluar.
     - Uji kalkulasi persentase budget kategori.
     - Cetak `[TEST PASSED] Fase 1 verified` jika semua kondisi benar.

Jalankan sekarang. Buat kode fungsional, bersih, tanpa placeholder TODO di logika utama.