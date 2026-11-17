Eksekusi migrasi KasFlow ke Next.js (App Router) + Tailwind CSS + shadcn/ui. Pertahankan seluruh logika fungsional yang sudah ada. Pastikan build lolos Vercel (`npm run build`).

### 1. Inisialisasi & Setup Lingkungan
- Setup Next.js App Router (`src/app/`, `src/components/`, `src/lib/`, `src/hooks/`).
- Install dependencies: `lucide-react`, `clsx`, `tailwind-merge`, `tesseract.js`, `sonner`, `recharts` (atau Chart.js wrapper React).
- Setup konfigurasi Tailwind CSS (`tailwind.config.js`) & `globals.css` dengan palet Zinc/Obsidian Linear Dark (`zinc-950`, `zinc-900`, `zinc-800`, aksen `emerald-500`, `emerald-400`).
- Pastikan konfigurasi Next.js (`next.config.js`/`next.config.mjs`) mendukung export/SSR client-only components secara tepat (gunakan directive `'use client'` pada komponen interaktif).

### 2. Komponen `<AmbientWallpaper />` (`src/components/AmbientWallpaper.tsx`)
- Container: `pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none`.
- Latar: `bg-zinc-950`.
- Aurora Mesh Orbs: 3 div blur besar (`blur-[100px] md:blur-[140px]`, `rounded-full`, `will-change-transform`):
  * Orb 1: Emerald (`bg-emerald-500/12`), floating animation 20s infinite ease-in-out.
  * Orb 2: Teal/Cyan (`bg-teal-500/10`), floating animation 24s infinite ease-in-out reverse.
  * Orb 3: Slate Blue (`bg-blue-600/8`), floating animation 28s infinite ease-in-out.
- Architectural Grid: CSS background linear-gradient grid (1px grid lines, 32px or 40px tile), radial-gradient mask fade-out di tepi layar.
- Scanning Light Beam: Garis tipis gradien melintas lambat dari atas ke bawah (animasi CSS keyframe 12-16s).
- Mouse Spotlight (Desktop): Listen `mousemove` via `requestAnimationFrame`, update CSS vars `--mouse-x` dan `--mouse-y`. Render radial spotlight `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(16, 185, 129, 0.06), transparent 80%)`.
- Ringan, 60fps, tidak memblokir pointer mouse (`pointer-events-none`).

### 3. State Management & Storage Bersih (`src/lib/storage.ts`)
- Key LocalStorage: `kasflow_transactions`, `kasflow_budgets`, `kasflow_goals`, `kasflow_user_profile`.
- **ATURAN MUTLAK KOSONG (Rp 0):** Default awal transaksi `[]` dan celengan `[]`. Jangan pernah auto-seed jika storage kosong atau baru di-refresh.
- Fungsi:
  * `getTransactions()`, `saveTransaction()`, `deleteTransaction()`
  * `getBudgets()`, `saveBudget()`
  * `getGoals()`, `saveGoal()`, `addSavingsToGoals()`, `deleteGoal()`
  * `resetAllData()`: Bersihkan seluruh storage ke array kosong (`[]`), set saldo Rp 0, trigger event update.
  * `seedDemoData()`: HANYA dieksekusi saat user menekan tombol "Isi Data Simulasi (Demo)". Berisi 5 transaksi contoh, 3 pagu kategori, 1 target celengan.

### 4. Engine & Porting Fitur Inti
- **Voice NLP Indonesia (`src/lib/voiceNLP.ts` & Voice Modal):**
  * Gunakan Web Speech API (`webkitSpeechRecognition` / `SpeechRecognition`) dengan `lang = 'id-ID'`.
  * Parser NLP lokal: ekstrak nominal (ribu, rb, k, juta, jt, ratus ribu, angka murni), nama transaksi, dan kategori otomatis (Makan, Belanja Harian, Tagihan & Kuota, Transportasi, Pendidikan/Anak, Lainnya).
- **Scan Struk OCR (`src/lib/receiptOCR.ts` & OCR Modal):**
  * Tesseract.js client-side OCR (`eng+ind`).
  * Ekstrak total tagihan (regex nominal terbesar atau label Total/Jumlah), nama toko (baris atas), tanggal.
- **Pagu Anggaran & Alert:**
  * Kalkulasi persentase per kategori. Beri badge/indikator visual: hijau (<75%), kuning/orange (75%-90%), merah (>90%).
- **Celengan Target:**
  * Progres tabungan, sisa hari, simulasi tabungan per hari/minggu.
- **Analitik Arus Kas:**
  * Ringkasan Pemasukan vs Pengeluaran, grafik tren harian / 7 hari terakhir (Recharts / Canvas Chart), rincian alokasi per kategori.
- **Import / Export:**
  * Export CSV & JSON backup.
  * Import/Restore JSON validasi skema file.

### 5. Layout & Navigasi Presisi Linear (`src/app/` & shadcn components)
- **Struktur Halaman / Tab:**
  * Sediakan tab navigasi: `Ringkasan` (Dashboard), `Riwayat` (Daftar Transaksi + Filter), `Anggaran` (Pagu), `Analitik` (Grafik Tren), `Celengan` (Goals), `Setelan` (Reset Data, Demo Seed, Backup/Restore).
- **Indikator Aktif Navigasi:**
  * Desktop Sidebar (`src/components/Sidebar.tsx`): Item aktif wajib mendapat `bg-emerald-500/15 text-emerald-400 font-medium border border-emerald-500/30`, item non-aktif `text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50`.
  * Mobile Bottom Nav (`src/components/MobileBottomNav.tsx`): Item aktif `text-emerald-400`, pill `bg-emerald-500/15`.
- **Mobile-First UX:**
  * Kartu Saldo Utama mobile: Bersih, nominal besar, hindari tombol duplikat aksi cepat di dalam kartu. FAB (Floating Action Button) mengambang untuk input cepat / suara / foto.
  * Baris Transaksi mobile: Maksimal 2 baris terstruktur, gunakan `truncate` untuk nama toko/item agar tidak overflow di layar kecil (<360px).
- **Modal / Dialog / Drawer:**
  * Gunakan komponen shadcn `Dialog` atau `Drawer` untuk Tambah Transaksi, Rekam Suara, Scan Struk, Tambah Anggaran, Tambah Celengan. Modal harus terpusat, responsif, backdrop `backdrop-blur-sm bg-black/60`, z-index rapi, dismiss lancar tanpa click-bleed.

### 6. Verifikasi & Build
- Jalankan pengecekan TypeScript & ESLint.
- Jalankan `npm run build` dan pastikan output clean tanpa fatal type/syntax error.
- Hapus artefak file usang jika ada duplikasi struktural.