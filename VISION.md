# Visi Project: KasFlow (Smart Family & Personal Finance PWA)
- Tujuan Utama: Aplikasi web pencatat pengeluaran harian dan perencana anggaran untuk masyarakat awam (keluarga & mahasiswa), mendukung input cepat via suara (Voice-to-Text), pemindaian struk (OCR), serta input manual.
- Target Perangkat: Fleksibel Desktop & Mobile (PWA dengan manifest.json + Service Worker).
  * Mobile (< 768px): Bottom navigation bar, Floating Action Button (FAB) Rekam Suara & Foto Struk yang ramah jempol, kartu ringkas.
  * Desktop (>= 768px): Dashboard multi-kolom lebar, tabel transaksi lengkap, grafik analitik arus kas, dan panel budget berdampingan.
- Tech Stack: HTML5, Tailwind CSS (CDN), Vanilla JS (ES6+), Chart.js, Web Speech API (id-ID), Tesseract.js (OCR struk client-side), LocalStorage + Export/Import JSON/CSV.
- Fitur Utama Bertahap:
  1. Core Dashboard & Budgeting: Atur pemasukan bulanan & batas anggaran per kategori (Makan, Belanja Harian, Tagihan & Kuota, Transportasi, Pendidikan/Anak, Lainnya), kalkulasi sisa saldo, dan peringatan warna saat budget >75% dan >90%.
  2. Pencatatan Suara Cerdas (Voice-to-Expense id-ID): Rekam suara alami (misal "Beli beras 65 ribu kategori makan"), parser NLP lokal mengekstrak nominal (ribu/rb/k/juta/jt), nama item, dan kategori otomatis.
  3. Pemindai Struk Belanja (Receipt OCR): Upload foto atau kamera HP langsung, ekstrak total belanja, nama toko, dan tanggal otomatis via Tesseract.js.
  4. Analitik, Celengan Target & Laporan: Grafik tren pengeluaran (Chart.js), simulasi target tabungan harian, export CSV & backup JSON.
  5. UI/UX Ramah Masyarakat Awam: Terapkan `.agents/skills/ui-ux-pro-max` & `.agents/skills/design-system`, bahasa Indonesia santai & jelas, ukuran font nyaman, mode Gelap & Terang.
- Aturan Teknis: JANGAN pernah mengedit `ai_brain.py`, `BOSS_IDEA.md`, maupun `/tmp/wait_for_brain.sh`.
