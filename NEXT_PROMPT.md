Eksekusi pembersihan bug interaksi modal dan CSS redundancy:

1. Perbaiki `index.html`:
   - Cabut class `pointer-events-none` dari root `#voice-overlay` dan modal overlay lain jika ada. Modal container harus default menangkap event saat tampil. Biarkan `.hidden` (di `custom.css`) yang mematikan `pointer-events` saat modal tertutup.
   - Pastikan klik area backdrop (luar modal-content) menutup modal secara konsisten. Tambahkan handler/delegation event listener untuk `data-close-modal` atau klik backdrop target `e.target === overlayElement`.

2. Bersihkan `css/custom.css`:
   - Hapus blok duplikat di akhir file (baris 156-164 yang mendefinisikan ulang `.hidden` dan `#wallpaper-layer`).
   - Pertahankan satu sumber kebenaran aturan `.hidden`:
   ```css
   .hidden,
   [id$="-modal"].hidden,
   [id$="-overlay"].hidden,
   [id^="modal-"].hidden {
     display: none !important;
     pointer-events: none !important;
   }
   ```

3. Periksa `js/app.js` (atau modul modal terkait):
   - Pastikan delegasi event listener `click` pada `[data-open-modal]` dan `[data-close-modal]` berfungsi tanpa error console.
   - Pastikan tombol buka modal:
     - Voice (`#btn-voice`, `#btn-voice-mobile`)
     - OCR (`#btn-ocr`, `#btn-ocr-mobile`)
     - Manual (`#btn-manual`, `#btn-manual-mobile`)
     berfungsi normal di desktop dan mobile.

4. Buat runnable mini assert check atau console sanity check untuk verifikasi status modal (buka, tutup, backdrop click). Commit dan push ke repository.