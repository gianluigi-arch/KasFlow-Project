Implementasi Fase 3: Pemindai Struk OCR (Tesseract.js Client-Side).

Kebutuhan teknis:

1. Library & Asset:
   - Tambah CDN Tesseract.js v5 (unpkg/jsdelivr) di `index.html`.
   - Update worker script path agar work offline jika dicache Service Worker (`sw.js`).

2. Input & Trigger UI:
   - Tambah tombol "Scan Struk" di Desktop navbar (`index.html`) samping Voice button.
   - Tambah opsi scan struk pada mobile UI (tiga aksi: Suara, Kamera/Struk, Manual).
   - Hidden input: `<input type="file" id="ocr-file-input" accept="image/*" capture="environment" class="hidden">`.
   - Modal loading OCR: progress percentage (0-100%), cancel button, preview gambar thumbnail.

3. Engine Pemroses Struk (`js/ocr.js`):
   - Preprocessing native canvas: resize max-width 1200px, convert grayscale, contrast threshold ringan via `ctx.getImageData`. Cepat, akurat, tanpa library berat.
   - Run Tesseract OCR bahasa `ind` atau `eng` (fallback graceful bila offline model belum siap).
   - Parser Regex OCR:
     - Total: cari pola kata "TOTAL", "TAGIHAN", "JUMLAH", "RP", "BAYAR" diikuti nominal angka (`Rp\s*[\d\.,]+`). Ambil angka terbesar valid jika kata kunci gagal.
     - Tanggal: pola `\d{1,2}[/-]\d{1,2}[/-\d{2,4}`. Konversi ke `YYYY-MM-DD`.
     - Merchant/Nama Toko: ambil baris teks 1-3 teratas yang bukan sampah OCR (panjang >= 3 char).
     - Prediksi kategori: kata kunci minimarket/pasar ("indomaret", "alfamart", "supermarket") -> "Belanja Harian", resto/kafe/warung -> "Makan".
   - Integrasi Autofill: oper objek hasil parsing struk ke `openTxModal({ amount, category, date, note, receiptText })`.
   - Tampilkan review banner struk pada modal sebelum simpan.

4. Verifikasi & Safety:
   - Tambah test case mock teks OCR di `js/test.js`.
   - Error handling: gambar kabur, OCR gagal, memori limit. Beri notifikasi toast yang jelas.
   - Update `REPORT.md` dan `ROADMAP.md`.