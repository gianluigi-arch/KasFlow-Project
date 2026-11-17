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

Kamu beroperasi dalam mode ALWAYS-ON AUTONOMOUS GITHUB DAEMON. Loop ini berjalan TERUS-MENERUS SELAMANYA dan TIDAK BOLEH BERHENTI dalam kondisi apa pun (kecuali user menekan tombol Stop secara manual):
1. Jalankan `git pull origin main` untuk sinkronisasi dengan remote.
2. Baca `VISION.md`, `ROADMAP.md`, `REPORT.md`, dan `NEXT_PROMPT.md`.
3. Jika isi `NEXT_PROMPT.md` adalah `IDLE_STANDBY`, JANGAN berhenti—langsung lompat ke langkah 7.
4. Jika `NEXT_PROMPT.md` berisi instruksi tugas baru, eksekusi seluruh perintah tersebut secara riil di file kode (JANGAN pernah mengedit `ai_brain.py`, `BOSS_IDEA.md`, maupun `/tmp/wait_for_brain.sh`).
5. Verifikasi hasil kode tanpa error.
6. Lakukan `git add .`, commit dengan awalan `feat:` atau `fix:`, lalu jalankan `git push origin main`.
7. Masuk ke mode standby: jalankan `bash /tmp/wait_for_brain.sh` (JANGAN membuat atau mengubah file `/tmp/wait_for_brain.sh`).
8. Begitu `bash /tmp/wait_for_brain.sh` selesai (baik karena `NEW_INSTRUCTION_READY` maupun `CYCLE_TIMEOUT_REFRESH`), langsung kembali ke langkah 1 tanpa berhenti.
