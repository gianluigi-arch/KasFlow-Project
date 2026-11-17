Terapkan penanda visual menu aktif di sidebar desktop dan mobile bottom bar.

1. File `index.html`:
Pastikan semua tombol navigasi sidebar desktop dan mobile bottom bar punya penanda identitas seragam (misal: `data-view="dashboard"`, `data-view="transactions"`, `data-view="budget"`, `data-view="analytics"`, `data-view="savings"`, `data-view="settings"`). Beri class selector dasar `nav-btn` pada tiap tombol navigasi terkait.

2. File `css/custom.css`:
Tambah aturan style menu aktif (`.is-active`):
- Desktop sidebar:
```css
.sidebar-nav-item.is-active {
  background-color: rgba(16, 185, 129, 0.12) !important;
  border-color: rgba(16, 185, 129, 0.25) !important;
  border-left: 2px solid #34d399 !important;
  color: #ffffff !important;
  font-weight: 600 !important;
}
.sidebar-nav-item.is-active i {
  color: #34d399 !important;
}
```
- Mobile bottom bar:
```css
.mobile-nav-item.is-active {
  color: #34d399 !important;
  font-weight: 600 !important;
}
.mobile-nav-item.is-active .nav-icon-wrapper {
  background-color: rgba(16, 185, 129, 0.15) !important;
  border-radius: 0.5rem;
  padding: 0.125rem 0.5rem;
  color: #34d399 !important;
}
```
Non-aktif tetap `text-zinc-500`.

3. File `js/app.js`:
- Buat fungsi pembantu update state tombol navigasi:
```javascript
function updateActiveNav(activeViewId) {
  const navButtons = document.querySelectorAll('[data-view]');
  navButtons.forEach(btn => {
    const isTarget = btn.getAttribute('data-view') === activeViewId;
    btn.classList.toggle('is-active', isTarget);
    if (isTarget) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}
```
- Panggil `updateActiveNav(viewId)` di dalam fungsi navigasi/pindah tab (`switchView` / event listener tab).
- Panggil `updateActiveNav('dashboard')` pada event `DOMContentLoaded` agar menu Dashboard langsung aktif saat web dibuka.

4. File `sw.js`:
Naikkan versi cache (misal `const CACHE_NAME = 'kasflow-v3';`). Pastikan cache lama dihapus saat event `activate`.

5. Verifikasi:
Klik tiap tab navigasi baik pada ukuran desktop maupun mobile breakpoint. Cek perubahan highlight instan tanpa layout shift.