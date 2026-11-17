Selesaikan bug hilangnya Sidebar & Top Header pada Desktop (`>= 1024px`).

### 1. Refactor `css/custom.css`
- Hapus deklarasi `.hidden { display: none !important; }`. Rule ini merusak Tailwind responsive classes (`hidden lg:flex`, `hidden lg:block`).
- Tambahkan utilitas spesifik untuk modal:
```css
.modal-hidden {
  display: none !important;
}
```
- Pastikan tidak ada aturan CSS lain yang memaksa `display: none !important` pada elemen non-modal.

### 2. Update `index.html`
- Temukan seluruh container modal/overlay:
  - `#modalTransaction`
  - `#modalVoice`
  - `#modalOCR`
  - `#modalExport` (atau modal backup/restore)
  - `#modalBudgetSettings`
  - `#modalTargetPiggy`
  - Modal atau dialog lainnya
- Ganti class `hidden` pada elemen root modal tersebut menjadi `modal-hidden`.
- Periksa struktur Desktop (`>= 1024px`):
  - Left Sidebar: gunakan `hidden lg:flex flex-col w-64 shrink-0 ...` terpasang permanen di kiri viewport desktop. Berisi navigasi vertikal: Dashboard, Riwayat Transaksi, Pagu Anggaran, Analitik Arus Kas, Celengan Target, Pengaturan.
  - Sticky Top Header Desktop: berada di atas area konten utama (`flex-1`). Tampilkan judul halaman/sapaan di kiri, tombol aksi di kanan: `Rekam Suara`, `Scan Struk`, `+ Catat Manual`, dan Toggle Tema. Jangan terpotong atau tertutup elemen lain (`z-20` atau `z-30`).
- Periksa struktur Mobile (`< 1024px`):
  - Sidebar desktop tetap tersembunyi (`hidden lg:flex`).
  - Mobile header ringkas tampil di atas.
  - Bottom navigation bar tetap aktif di bawah (`lg:hidden`).

### 3. Update JavaScript (`js/app.js` atau file terkait)
- Ganti helper pembuka/penutup modal:
  - Buka modal: hapus class `modal-hidden` (bukan `hidden`).
  - Tutup modal: tambahkan class `modal-hidden` (bukan `hidden`).
- Pastikan listener klik tombol aksi di Top Header desktop (`Rekam Suara`, `Scan Struk`, `+ Catat Manual`, Toggle Tema) berfungsi membuka modal atau trigger fungsi terkait tanpa error console.

### 4. Verifikasi
- Validasi via script headless / Node assertion:
  - Tidak ada class `hidden` dengan `!important` di `css/custom.css`.
  - Class `modal-hidden` ada di `css/custom.css`.
  - Modal markup menggunakan `modal-hidden`.
  - Sidebar memiliki class `lg:flex` atau sejenis untuk desktop.
  - Desktop top header memiliki tombol aksi lengkap.
- JANGAN sentuh `ai_brain.py`, `BOSS_IDEA.md`, atau `/tmp/wait_for_brain.sh`.