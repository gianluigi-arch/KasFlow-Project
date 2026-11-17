Audit dan perbaiki mutlak persistensi database dan cache PWA. Hapus auto-seed otomatis. Minimal diff, no fluff.

1. `js/db.js`:
- Cari dan hapus semua pemanggilan otomatis pengisian data contoh (`seedData`, `initMock`, `if (!data.length)`).
- Default state saat key kosong:
  * `transactions`: `[]`
  * `savings`: `[]`
  * `budgets`: default kategori dengan `spent: 0`
- Buat fungsi manual `seedDemoData()`: isi transaksi contoh HANYA jika fungsi ini dipanggil secara eksplisit. Jangan panggil saat load file.
- Ekspor `seedDemoData` dan fungsi reset bersih `resetAllData()`.

2. `js/app.js`:
- Hubungkan tombol "Hapus Semua Data" di menu Pengaturan:
  * Panggil `resetAllData()` / bersihkan `localStorage` key `kasflow_*`.
  * Reset in-memory state: array transaksi = `[]`, celengan = `[]`.
  * Render ulang seluruh view langsung: Saldo Rp 0, Pemasukan Rp 0, Pengeluaran Rp 0, list kosong.
  * Tampilkan toast notifikasi: "Semua data berhasil dihapus bersih".
- Sediakan tombol manual "Isi Data Simulasi (Demo)" di Pengaturan:
  * Klik tombol panggil `seedDemoData()`, muat ulang state, render UI, tampilkan toast "Data demo dimuat".

3. `sw.js`:
- Ubah cache name menjadi `kasflow-clean-db-v2`.
- Pastikan event `activate` membuang semua cache lama:
```js
caches.keys().then(keys => Promise.all(
  keys.filter(k => k !== 'kasflow-clean-db-v2').map(k => caches.delete(k))
))
```

4. Verifikasi:
- Uji alur: Isi data -> Klik "Hapus Semua Data" -> Refresh browser -> Pastikan saldo tetap Rp 0 dan data tidak bangkit dari kubur.