// Interactive Topography & Cosmic Particle Canvas Wallpaper (Vanilla / Client)
(function () {
  const canvas = document.getElementById("topography-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let animationFrameId;
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  let targetMouseX = width / 2;
  let targetMouseY = height / 3;
  let currentMouseX = targetMouseX;
  let currentMouseY = targetMouseY;
  let hasMouse = false;

  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    if (ctx.resetTransform) ctx.resetTransform();
    ctx.scale(dpr, dpr);
    initParticles();
  }

  function handleMouseMove(e) {
    hasMouse = true;
    targetMouseX = e.clientX;
    targetMouseY = e.clientY;
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("mousemove", handleMouseMove, { passive: true });

  let particles = [];
  function initParticles() {
    const isMobile = width < 768;
    const count = isMobile ? 45 : 90;
    particles = [];
    for (let i = 0; i < count; i++) {
      const baseAlpha = 0.12 + Math.random() * 0.43;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1 + Math.random() * 1.2,
        vy: 0.2 + Math.random() * 0.4,
        vx: (Math.random() - 0.5) * 0.3,
        alpha: baseAlpha,
        baseAlpha: baseAlpha,
        pulseSpeed: 0.01 + Math.random() * 0.02,
        pulseAngle: Math.random() * Math.PI * 2,
      });
    }
  }

  resize();

  const lineCount = 14;
  let time = 0;

  function render() {
    time += 0.008;

    if (hasMouse) {
      currentMouseX += (targetMouseX - currentMouseX) * 0.06;
      currentMouseY += (targetMouseY - currentMouseY) * 0.06;
    } else {
      currentMouseX = width / 2 + Math.sin(time * 0.5) * (width * 0.25);
      currentMouseY = height / 3 + Math.cos(time * 0.4) * (height * 0.15);
    }

    ctx.clearRect(0, 0, width, height);

    // 1. Flowing Contour Lines
    ctx.lineWidth = 1;
    const stepX = 14;

    for (let i = 0; i < lineCount; i++) {
      const baseY = ((i + 0.5) / lineCount) * height;
      const lineOffset = i * 0.6;
      const alpha = 0.04 + (i / lineCount) * 0.03;

      ctx.strokeStyle = "rgba(255, 255, 255, " + alpha.toFixed(3) + ")";
      ctx.beginPath();

      for (let x = 0; x <= width + stepX; x += stepX) {
        const freq1 = 0.0022;
        const freq2 = 0.0045;
        const speed1 = 0.8;
        const speed2 = 0.6;
        const amp1 = 20 + (i % 3) * 6;
        const amp2 = 12 + (i % 2) * 5;

        let y =
          baseY +
          Math.sin(x * freq1 + time * speed1 + lineOffset) * amp1 +
          Math.cos(x * freq2 - time * speed2 + lineOffset) * amp2;

        const dx = x - currentMouseX;
        const dy = y - currentMouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 180) {
          const repelForce = (1 - dist / 180) * 28;
          y += (dy >= 0 ? 1 : -1) * repelForce;
        }

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.stroke();
    }

    // 2. Drifting Cosmic Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      p.y -= p.vy;
      p.x += p.vx;

      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      const dx = p.x - currentMouseX;
      const dy = p.y - currentMouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 140 && dist > 0) {
        const repelX = (dx / dist) * (1 - dist / 140);
        p.vx += repelX * 0.02;
      }

      p.vx *= 0.98;

      p.pulseAngle += p.pulseSpeed;
      p.alpha = Math.max(0.08, Math.min(0.65, p.baseAlpha + Math.sin(p.pulseAngle) * 0.15));

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, " + p.alpha.toFixed(3) + ")";
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      animationFrameId = requestAnimationFrame(render);
    }
  }

  render();

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    } else {
      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(render);
      }
    }
  });
})();

