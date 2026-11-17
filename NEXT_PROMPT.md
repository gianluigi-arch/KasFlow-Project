Audit interaktivitas total pada index.html dan JS.

Langkah:
1. Modal & Overlay Check:
   - Cek semua modal (`#transaction-modal`, `#voice-modal`, `#ocr-modal`, target modal).
   - Pastikan modal tertutup punya class `hidden` dan tidak tangkap klik (`pointer-events-none` saat nonaktif).
   - Pastikan backdrop click atau tombol escape/batal menutup modal dengan benar.

2. Event Listener Sanity:
   - Verifikasi tombol manual input, filter tanggal, pagination (jika ada), switch kategori.
   - Verifikasi Voice modal start/stop mic Web Speech API id-ID.
   - Verifikasi Receipt OCR file input/drag-drop worker init.
   - Verifikasi CRUD celengan target & kalkulasi sisa budget.
   - Verifikasi Export CSV/JSON dan Import JSON.
   - Verifikasi Theme Switcher (Obsidian Dark ke Light Mode).

3. Fix:
   - Perbaiki elemen macet atau unclickable.
   - Bersihkan console errors.

Larangan: Jangan sentuh `ai_brain.py`, `BOSS_IDEA.md`, `/tmp/wait_for_brain.sh`.