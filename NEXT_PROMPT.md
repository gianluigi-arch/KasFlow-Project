Eksekusi Fase 2: Voice-to-Expense NLP Lokal id-ID.

1. Voice Capture (`js/voice.js` atau integrasi modul):
- Pakai `window.SpeechRecognition` atau `window.webkitSpeechRecognition`.
- Set `recognition.lang = 'id-ID'`. Continuous false, interimResults false.
- Trigger dari tombol mic di Mobile FAB dan Desktop Navbar.
- Buat visual state: modal listening overlay pulsing merah/hijau, tombol batalkan rekam.
- Tangani error graceful (browser no-support, mic denied, no speech detected). Tampilkan notifikasi toast jika browser tidak support.

2. Parser Teks NLP Lokal (`js/nlp.js`):
- Buat fungsi murni `parseExpenseVoice(text)`.
- Normalisasi teks: lowercase, trim, hilangkan tanda baca berlebih.
- Nominal regex:
  * Deteksi satuan: `k`, `rb`, `ribu`, `jt`, `juta`, `ratus ribu`.
  * Tangani variasi: "50 ribu" = 50000, "15k" = 15000, "1.5 juta" = 1500000, "2 ratus ribu" = 200000, angka polos "75000".
- Tipe Transaksi:
  * Default `expense`.
  * Set `income` jika ada kata kunci: `gaji`, `dapat uang`, `pemasukan`, `transfer masuk`, `bonus`, `terima`.
- Kategori matching kata kunci:
  * `Makan`: makan, minum, soto, bakso, nasi, warteg, kopi, cafe, jajan, beras, sarapan, siang, malam.
  * `Belanja Harian`: belanja, sabun, odol, minyak, deterjen, indomaret, alfamart, pasar, popok.
  * `Transportasi`: bensin, pertalite, pertamax, gojek, grab, ojol, angkot, parkir, tol.
  * `Tagihan & Kuota`: pulsa, kuota, paket data, pln, listrik, token, pdam, wifi, indihome, bpjs.
  * `Pendidikan`: spp, buku, sekolah, les, kuliah, seragam.
  * `Hiburan`: bioskop, tiket, main, game, topup.
  * Fallback: `Lainnya`.
- Nama item/catatan:
  * Bersihkan kata stopword awal ("beli", "bayar", "buat", "untuk", "kategori", nominal terdeteksi).
  * Sisa kata jadi title transaksi (jadikan kapital huruf depan). Contoh: "beli bensin pertalite 30 ribu" judul "Bensin Pertalite", nominal 30000, kategori "Transportasi".

3. Modal Review Transaksi Suara:
- Suara selesai diproses, munculkan modal review:
  * Tampilkan teks suara asli.
  * Form pre-filled: Judul, Nominal, Kategori, Tipe.
  * Tombol konfirmasi "Simpan Transaksi" dan tombol edit manual jika parser meleset.
- Simpan masuk DB `kasflow_db_v1`, trigger update dashboard saldo dan budget bar.

4. Unit Test Verification (`js/test.js`):
- Tambah runnable assert test untuk `parseExpenseVoice()` minimal 6 variasi kalimat natural Indonesia:
  1. "Beli soto ayam 15 ribu kategori makan"
  2. "Bensin motor 25k"
  3. "Bayar token listrik 100 ribu"
  4. "Belanja minyak dan sabun di indomaret 65 rb"
  5. "Dapat transferan gaji 5 juta"
  6. "Kopi kenangan 22.500"
- Pastikan semua assert console lolos tanpa error.

5. Update File:
- Update `ROADMAP.md` (centang Fase 2).
- Catat changelog ringkas di `REPORT.md`.