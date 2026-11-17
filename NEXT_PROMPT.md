Audit dan perbaiki UI tidak bisa diklik.

1. Investigasi Lapisan Layar (CSS/DOM):
- Buka `index.html` dan file stylesheet terkait.
- Cek canvas atau div wallpaper interaktif / background gradient / particle layer.
- Pasang kelas `pointer-events-none` pada semua elemen background, decorative canvas, dan ambient glow.
- Pastikan modal backdrop hanya aktif dan intercept click saat modal terbuka (`hidden` saat tertutup, bukan opacity 0 tapi tetap menutupi layar).
- Cek stacking context `z-index`: konten dashboard dan navbar harus di atas background (`z-10` ke atas).

2. Cek Runtime Error JS:
- Buka `app.js` (atau script utama).
- Pastikan inisialisasi script tidak terhenti oleh uncaught exception sebelum addEventListener selesai dijalankan.
- Bungkus akses Web API opsional (SpeechRecognition, navigator.mediaDevices, Service Worker) dalam guard block.

3. Crosscheck Seluruh Tombol Fitur:
- Navigation bar / bottom tabs: pindah view dashboard, transaksi, analitik, celengan, pengaturan.
- FAB & Action Buttons: buka modal transaksi manual, voice input, OCR scanner.
- Form controls: submit transaksi, hapus item, tambah celengan, export CSV/JSON.
- Theme toggle: ganti Dark/Light mode dan pemilih wallpaper.

4. Verifikasi:
- Jalankan test simulasi klik pada button ID utama via script node / puppeteer / browser run test.
- Pastikan tidak ada overlay transparan menghalangi klik.