Implementasikan Interactive Topography & Cosmic Particle Canvas Wallpaper pada KasFlow.

### 1. Canvas Setup & Mount
- Lokasi file: Buat modul `TopographyWallpaper` (atau inject langsung ke root app/canvas DOM jika vanilla).
- Element: `<canvas id="topography-canvas" class="fixed inset-0 -z-10 pointer-events-none w-full h-full"></canvas>`.
- Base background: `#09090b`.
- Setup DPI: `canvas.width = window.innerWidth * window.devicePixelRatio`, scale context 2D proporsional agar tajam di Retina display.
- Handle resize event: update dimensi dan reset bounds partikel secara otomatis.
- Event mouse: listen `mousemove` pada `window` dengan lerp smoothing (kursor X/Y target vs kursor aktual) untuk hindari jitter. Handle mobile: fallback gyro atau drift konstan tanpa mouse.

### 2. Flowing Contour Lines (Topografi Organik)
- Jumlah garis: 12 hingga 15 garis kontur horizontal terdistribusi vertikal.
- Algoritma: loop horizontal step (tiap 10-15px).
  - Formula base: `y = baseY + Math.sin(x * freq1 + time * speed1) * amp1 + Math.cos(x * freq2 - time * speed2) * amp2`.
  - Reaksi kursor: hitung jarak `dx = x - mouseX`, `dy = y - mouseY`. Jika `dist < 180px`, dorong Y menjauhi kursor (`repelForce = (1 - dist / 180) * 28px`).
- Visual: `ctx.strokeStyle = "rgba(255, 255, 255, 0.04)"` hingga `rgba(255, 255, 255, 0.07)`, `ctx.lineWidth = 1`. Render mulus via `ctx.beginPath()`, `ctx.lineTo()`, `ctx.stroke()`.

### 3. Drifting Cosmic Particles
- Jumlah partikel: `45` untuk mobile (`window.innerWidth < 768`), `90` untuk desktop.
- Properti partikel: `{ x, y, size: random(1, 2.2), vy: random(0.2, 0.6), vx: random(-0.15, 0.15), alpha: random(0.12, 0.55), pulseSpeed: random(0.01, 0.03) }`.
- Pergerakan: melayang perlahan ke atas (`y -= vy`). Loop wrap-around saat lewat atas canvas (`y = height`).
- Interaksi: partikel dekat kursor melenceng halus ke samping (`vx += repelX * 0.02`).
- Visual: `ctx.fillStyle = "rgba(255, 255, 255, particle.alpha)"`, `ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)`.

### 4. Performa & Accessibility
- Loop: `requestAnimationFrame`.
- Pause animasi saat tab background (`document.hidden` via `document.addEventListener('visibilitychange')`) hemat baterai.
- Cek `window.matchMedia('(prefers-reduced-motion: reduce)')`. Jika aktif, render 1 frame statis tanpa rAF loop.

### 5. Integrasi Glassmorphism Kartu UI
- Selaraskan seluruh kontainer kartu utama, sidebar, summary card, dan bento box:
  - Gunakan kelas Tailwind: `bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm`.
  - Pastikan kontras teks tidak berkurang: label `text-zinc-400`, nilai angka `text-zinc-100 font-semibold`.
  - Header & modal tetap kontras tinggi tanpa bleed-through teks yang bertabrakan.

Eksekusi bersih. Pastikan `pointer-events-none` terpasang agar tidak memblokir klik tombol, input, maupun navigasi.