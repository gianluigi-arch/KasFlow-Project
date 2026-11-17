Lakukan redesign antarmuka total KasFlow ke gaya **Linear Precision Dark** sesuai instruksi Owner. JANGAN ubah atau hapus fungsi logika bisnis (`js/db.js`, `js/voice.js`, `js/ocr.js`, `js/analytics.js`) serta seluruh atribut `id` elemen DOM yang sudah terikat event listener.

Eksekusi langkah-langkah berikut:

### 1. Typography & Global Styling (`index.html` & `css/style.css`)
- Muat Google Fonts di `<head>`: `Instrument Sans` (weight 400, 500, 600, 700) dan `JetBrains Mono` (weight 400, 500, 600).
- Konfigurasi font family di Tailwind CDN config atau CSS:
  - Font Sans: `'Instrument Sans', sans-serif`
  - Font Mono: `'JetBrains Mono', monospace`
- Buat utility class di `css/style.css`:
  - `.tabular-nums { font-variant-numeric: tabular-nums; }`
  - `.modal-hidden { display: none !important; }`
  - Pastikan selektor `.hidden` Tailwind standar TIDAK memiliki `!important` agar breakpoint responsive (`hidden lg:flex`) berfungsi normal.
- Terapkan background Obsidian `#0B0C0E` dengan dot-grid pattern halus (`rgba(255,255,255,0.04)`) dan cursor spotlight interaktif yang tetap di bawah layer (`pointer-events-none -z-10`).

### 2. Komposisi Desktop Craft (`>= 1024px`) Tanpa Celah Kosong
- **Sidebar Kiri (`w-60`):** Tetap ramping, latar `#0B0C0E`, border kanan `border-white/[0.08]`.
- **Top Sticky Bar:** Tinggi proporsional, border bawah `border-white/[0.08]`, sapaan + tanggal + toggle tema + backup button.
- **Bento Grid Dashboard (12 Kolom):**
  - **Baris 1 (`grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch`):**
    * Kartu Sisa Saldo: `lg:col-span-6` (latar `#111215/90`, border `border-white/[0.08]`, nominal `tabular-nums font-mono text-3xl font-bold`).
    * Kartu Total Pemasukan: `lg:col-span-3` (aksen Emerald Sage `#10B981` tipis/lembut, teks nominal `tabular-nums font-mono`).
    * Kartu Total Pengeluaran: `lg:col-span-3` (aksen Rose Coral `#F43F5E` tipis/lembut, teks nominal `tabular-nums font-mono`).
  - **Baris 2 (`grid grid-cols-1 lg:grid-cols-12 gap-4 items-start`):**
    * Panel Transaksi Terakhir (`#recent-transactions-list`): `lg:col-span-7`, gaya Linear dense table list, pembatas baris `divide-y divide-white/[0.06]`, tanggal & nominal `font-mono tabular-nums`.
    * Panel Indikator Anggaran (`#budget-progress-container`): `lg:col-span-5`, layout ringkas 1 baris per kategori (nama kategori + nominal/persen `font-mono tabular-nums` + bar mini `h-1.5` rounded-full), mengisi vertikal seimbang dengan tabel transaksi.

### 3. Ergonomi Mobile-First (< 1024px / Khusus HP)
- **Hero & Aksi Cepat:**
  - Tampilkan ringkasan saldo bersih yang kompak.
  - Sediakan 3 tombol aksi cepat sejajar 1 baris: *Rekam Suara*, *Scan Struk*, dan *+ Catat* dengan tinggi sentuh minimal `min-h-[44px]`, padding sentuh nyaman untuk jempol.
- **Horizontal Swipe Budget Summary:**
  - Pada layar `< 1024px`, bungkus widget indikator budget dalam kontainer geser horizontal (`flex overflow-x-auto snap-x gap-3 no-scrollbar pb-2`) dengan kartu-kartu ringkas (*progress bar* `h-1`) agar daftar transaksi tidak tenggelam terlalu jauh ke bawah.
- **Bottom Navigation Bar:**
  - Buat bar navigasi bawah fixed: `fixed bottom-0 inset-x-0 z-40 h-16 bg-[#0B0C0E]/90 backdrop-blur-xl border-t border-white/[0.08] flex items-center justify-around px-2 lg:hidden`.
  - Icon dan label ringkas untuk navigasi view: Ringkasan/Dashboard, Riwayat, Anggaran, Analitik, Celengan, Setelan.
  - Kontainer konten utama diberi padding bawah lega: `pb-24 lg:pb-8` agar item terbawah tidak tertutup navigasi.
- **Modals sebagai Mobile Bottom Sheet:**
  - Untuk modal `#modal-manual`, `#modal-voice`, `#modal-ocr`:
    * Di layar HP (`< 768px`): Posisikan menempel di bawah sebagai Bottom Sheet (`fixed inset-x-0 bottom-0 max-h-[90vh] rounded-t-3xl overflow-y-auto transform transition-all`). Sertakan drag handle pill kecil di atas sheet.
    * Di layar Desktop (`>= 768px`): Posisikan di tengah layar (`md:relative md:max-w-lg md:rounded-2xl`).
    * Pastikan pembukaan & penutupan modal menggunakan class `.modal-hidden` tanpa merusak event listener backdrop.

### 4. Service Worker & Cache Refresh (`sw.js`)
- Ubah `CACHE_NAME` menjadi `'kasflow-linear-v1'`.
- Pastikan kode instalasi dan aktivasi memiliki:
  ```javascript
  self.addEventListener('install', (event) => {
    self.skipWaiting();
    // caching logic...
  });
  self.addEventListener('activate', (event) => {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )).then(() => self.clients.claim())
    );
  });
  ```

### 5. Verifikasi & Safety Check
- Cek semua tombol trigger modal: `#btn-manual-expense`, `#btn-voice-expense`, `#btn-ocr-receipt`, tombol close modal, dan submit form tetap bekerja 100%.
- Cek tab switching pada sidebar desktop dan bottom bar mobile agar sinkron mengubah view aktif.
- Pastikan tidak ada sintaks error di console browser dan tidak ada tabrakan CSS.