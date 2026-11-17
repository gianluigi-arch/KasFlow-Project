Bug kontras tema Terang. Perbaiki `index.html` dan `js/app.js`:

1. File `index.html`:
- Ubah class `<body>`:
  `bg-zinc-50 dark:bg-[#050608] text-zinc-900 dark:text-zinc-100 font-sans min-h-screen selection:bg-emerald-500/30 antialiased transition-colors duration-200 select-none md:select-auto`
- Ubah `#ambient-wallpaper`:
  Ganti `bg-[#050608]` jadi `bg-zinc-50 dark:bg-[#050608] transition-colors duration-200`.
- Ubah dot grid di dalam `#ambient-wallpaper`:
  Ganti class jadi `absolute inset-0 bg-[radial-gradient(rgba(0,0,0,0.04)_1px,transparent_1px)] dark:bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:24px_24px]`.
- Orbs & Spotlight glow:
  Emerald orb: `bg-emerald-500/5 dark:bg-emerald-500/10`
  Indigo orb: `bg-indigo-500/5 dark:bg-indigo-500/10`
  Spotlight glow `#interactive-spotlight`: `bg-emerald-500/[0.04] dark:bg-emerald-400/[0.07]`

2. File `js/test.js`:
- Tambah unit test assert: ganti tema ke 'light', verifikasi elemen body dan wallpaper tidak timpa teks, kembalikan ke default dark.

3. Jalankan verifikasi test suite di browser. Pastikan zero error. Push commit format `fix: dual-theme background contrast for light mode fallback`.