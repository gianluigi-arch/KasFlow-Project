Terapkan ide Owner untuk Default Dark Mode dan Wallpaper Interaktif Tailwind CSS.

Larangan: Jangan ubah `ai_brain.py`, `BOSS_IDEA.md`, atau `/tmp/wait_for_brain.sh`.

Detail tugas teknis:

1. **Default Dark Mode Logic (`index.html` & `js/app.js`):**
   - Di `<head>` `index.html`, pasang script inisiasi tema sebelum render:
     ```javascript
     if (localStorage.getItem('kasflow_theme') === 'light') {
       document.documentElement.classList.remove('dark');
     } else {
       document.documentElement.classList.add('dark');
     }
     ```
   - Di `js/app.js`, fungsi toggle tema harus sinkronkan icon Matahari/Bulan dan simpan `'dark'` atau `'light'` ke key `kasflow_theme`. Jika data belum ada, anggap user ada di mode `dark`.
   - Pastikan tag `<body>` memiliki class `bg-[#050608] text-zinc-100 dark:text-zinc-100 font-sans min-h-screen selection:bg-emerald-500/30`.

2. **Lapisan Wallpaper Fixed Tailwind (`index.html`):**
   - Letakkan tepat di bawah pembuka `<body>`:
     ```html
     <div id="ambient-wallpaper" class="fixed inset-0 -z-10 overflow-hidden bg-[#050608] pointer-events-none select-none">
       <!-- Dot Grid Pattern -->
       <div class="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:24px_24px]"></div>
       <!-- Top-Left Emerald Orb -->
       <div class="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-emerald-500/10 blur-[130px] animate-pulse"></div>
       <!-- Bottom-Right Indigo Orb -->
       <div class="absolute -bottom-32 -right-32 w-[480px] h-[480px] rounded-full bg-indigo-500/10 blur-[140px]"></div>
       <!-- Interactive Spotlight Glow -->
       <div id="interactive-spotlight" class="absolute -top-48 -left-48 w-[420px] h-[420px] rounded-full bg-emerald-400/[0.07] blur-[100px] transition-transform duration-300 ease-out will-change-transform opacity-0"></div>
     </div>
     ```

3. **Interaktivitas Spotlight Kursor & Touch (`js/app.js`):**
   - Tambahkan listener window `mousemove` dan `touchmove`:
     ```javascript
     const spotlight = document.getElementById('interactive-spotlight');
     if (spotlight) {
       let rafId = null;
       const moveGlow = (x, y) => {
         if (rafId) cancelAnimationFrame(rafId);
         rafId = requestAnimationFrame(() => {
           spotlight.style.opacity = '1';
           spotlight.style.transform = `translate3d(${x}px, ${y}px, 0)`;
         });
       };
       window.addEventListener('mousemove', (e) => moveGlow(e.clientX, e.clientY), { passive: true });
       window.addEventListener('touchmove', (e) => {
         if (e.touches && e.touches[0]) {
           moveGlow(e.touches[0].clientX, e.touches[0].clientY);
         }
       }, { passive: true });
     }
     ```

4. **Surface Audit & Card Hover Glow:**
   - Tambahkan class `transition-all duration-300 hover:border-emerald-500/30 hover:bg-zinc-900/90` pada kartu ringkasan dashboard, kartu anggaran, form transaksi, dan modul celengan.
   - Pastikan semua modal, sidebar, dropdown, dan input menggunakan background `bg-zinc-900/80` atau `bg-zinc-950/90` dengan border `border-zinc-800` saat gelap. Tidak boleh ada background putih tak terduga (`bg-white` tanpa `dark:bg-zinc-...`).

5. **Self-Check Test (`js/test.js`):**
   - Tambahkan assertion cek keberadaan `#ambient-wallpaper`, `#interactive-spotlight`, serta status `document.documentElement.classList.contains('dark')` saat tema tidak disetel `light`.

Eksekusi sekarang. Tulis kode ringkas dan rapi.