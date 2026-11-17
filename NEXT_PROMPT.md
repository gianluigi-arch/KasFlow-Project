Selesaikan bug kritis modal dan pointer blocking pada `css/custom.css`, `index.html`, dan `js/app.js`.

1. `css/custom.css`:
   - Tambah rule eksplisit di paling bawah:
     ```css
     .hidden {
       display: none !important;
     }
     #wallpaper-layer, #cursor-spotlight, .ambient-glow {
       pointer-events: none !important;
       z-index: -10 !important;
     }
     ```

2. `index.html`:
   - Audit seluruh modal: `#modal-voice`, `#modal-ocr`, `#modal-manual`, `#modal-budget`, dan modal lain.
   - Ubah elemen pembungkus terluar modal agar seragam:
     `class="hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"`
   - Ubah kontainer dalam kartu modal:
     `class="relative w-full max-w-md mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"`
   - Cek `#wallpaper-layer`, `#cursor-spotlight`, pastikan memiliki class `pointer-events-none -z-10`.

3. `js/app.js`:
   - Buat fungsi kontrol modal:
     ```javascript
     function openModal(modalId) {
       const el = document.getElementById(modalId);
       if (!el) return;
       el.classList.remove('hidden');
       document.body.classList.add('overflow-hidden');
     }
     function closeModal(modalId) {
       const el = document.getElementById(modalId);
       if (!el) return;
       el.classList.add('hidden');
       if (!document.querySelector('.fixed.inset-0.z-50:not(.hidden)')) {
         document.body.classList.remove('overflow-hidden');
       }
     }
     function closeAllModals() {
       document.querySelectorAll('.fixed.inset-0.z-50').forEach(m => m.classList.add('hidden'));
       document.body.classList.remove('overflow-hidden');
     }
     ```
   - Pasang Event Delegation pada `document`:
     - Klik `[data-view]`: alihkan view aktif (desktop & bottom nav).
     - Klik buka modal (`#btn-voice`, `#btn-ocr`, `#btn-manual`, atau trigger lain): panggil `openModal(...)`.
     - Klik `[data-close-modal]`: panggil `closeModal(...)`.
     - Klik backdrop luar modal: jika `e.target` adalah modal wrapper (`.fixed.inset-0.z-50`), tutup modal bersangkutan.
     - Keydown `Escape`: panggil `closeAllModals()`.
   - Pada inisialisasi aplikasi (`DOMContentLoaded` / `init()`):
     - Panggil `closeAllModals()`.
     - Pastikan view `dashboard` tampil default.
     - Render transaksi dan budget normal tanpa terblokir.

4. Verifikasi mandiri:
   - Buka modal rekam suara, pastikan kotak berada tepat di tengah layar (bukan pojok kiri atas).
   - Tutup modal rekam suara via tombol close atau klik backdrop luar.
   - Verifikasi klik tombol sidebar, bottom nav, dan add expense berfungsi normal tanpa invisible blocking.