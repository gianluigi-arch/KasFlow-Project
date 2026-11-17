Terapkan koreksi visual True Linear Precision Dark pada `index.html` dan `js/app.js`.

1. Surface & Ikon Monokrom:
- Ubah kartu `Sisa Saldo Kas`: Hapus gradien hijau tua. Pakai `bg-[#111214] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]`.
- Ubah badge ikon kategori transaksi & anggaran: Hapus warna ungu/biru/oranye/hijau. Ganti ke monokrom presisi: `bg-white/[0.04] border border-white/[0.08] text-zinc-300`.
- Teks saldo & nominal tetap tegas dengan kontras tinggi (`text-white`, `text-zinc-400`).

2. Keseimbangan Kolom Kiri & Kanan (Desktop):
- Bawah daftar 5 Transaksi Terakhir (kolom kiri): Tambah panel `Mini Aktivitas 7 Hari & Rasio Harian`.
  * Isi: Bar chart mini (canvas / SVG bar 7 hari pengeluaran) + 2 metrik ringkas: Rata-rata Pengeluaran/Hari dan Sisa Hari Gajian.
  * Tinggi total kolom kiri harus setara kolom kanan tanpa ruang kosong menganga.
- Kolom kanan `Indikator Anggaran`: Padatkan. Ganti kotak terpisah jadi dense list presisi (`divide-y divide-white/[0.06] py-2.5`), progress bar tipis `h-1.5 bg-white/[0.06]`.

3. Ergonomi Mobile (< 768px):
- Header Dompet Kompak (`md:hidden`):
  * Sembunyikan kartu split Pemasukan & Pengeluaran terpisah di mobile.
  * Tampilkan satu Compact Wallet Card: Saldo utama besar + inline pill ringkas badge Pemasukan (`+Rp ...`) dan Pengeluaran (`-Rp ...`).
  * Tombol aksi cepat ramah jempol (min-height 48px).
  * Transaksi langsung tampak tanpa scroll jauh.
- Modal: Pastikan semua modal tampil sebagai Bottom Drawer di mobile (`items-end sm:items-center`, kontainer `w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl`).

4. Integritas:
- Jangan rusak Voice NLP, OCR, Chart.js, Export/Import JSON, atau event listener.
- Jaga Light Mode fallback jika class `.dark` dilepas.
- Minimal diff, native Tailwind classes. Verifikasi syntax dan visual.