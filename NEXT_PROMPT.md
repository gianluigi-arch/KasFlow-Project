Terapkan dua perbaikan visual presisi pada `index.html` dan `app.js`. Tanpa rombak layout makro.

1. Sidebar Status Widget (Desktop Kiri Bawah):
- Cari container status penyimpanan lokal di bottom sidebar desktop (`index.html`).
- Format header status 1 baris sejajar:
  ```html
  <div class="flex items-center gap-2">
    <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
    <span class="text-xs font-medium text-zinc-200 truncate">Penyimpanan Lokal Aktif</span>
  </div>
  <p class="text-[11px] text-zinc-500 leading-relaxed mt-1.5">Data aman di browser lokal Anda</p>
  ```
- Pastikan teks tidak bertumpuk atau tertekan wrap jelek.

2. Mini Bar Chart 7 Hari (Widget Tren Pengeluaran Harian):
- Cari fungsi render mini chart 7 hari di `app.js` (atau template HTML jika statis/dinamis).
- Container bar 7 hari gunakan: `h-16 flex items-end justify-between gap-2 pt-3`.
- Logic render batang tiap hari:
  - Cari nilai max expense dari 7 hari terakhir untuk hitung rasio tinggi (persentase).
  - Jika `expense > 0`:
    * Render bar dengan kelas: `bg-emerald-500 hover:bg-emerald-400 rounded-t-sm transition-all cursor-pointer`
    * Set inline `style="height: ${heightPercent}%;"` dengan proteksi `min-h-[10px]` (atau kelas Tailwind `min-h-[10px]`).
  - Jika `expense === 0`:
    * Render garis baseline tipis: `h-[3px] bg-white/[0.08] rounded-full w-full`.
  - Tooltip interaktif:
    * Tambahkan atribut `title="${dayName}: Rp ${nominalFormatted}"` pada elemen bar/kolom agar hover desktop & tap mobile tampilkan nominal jelas via browser native tooltip.
- Label teks hari (Rab, Kam, Jum, dst.) di bawah batang tetap presisi (`text-[10px] text-zinc-500 text-center mt-1.5 font-mono`).

Cek tampilan desktop & mobile. Pastikan tidak ada script error dan tidak merusak event handler lain.