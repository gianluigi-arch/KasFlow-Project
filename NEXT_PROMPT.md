Tuntaskan Fase 6 di `index.html` dan `app.js`. Jangan sentuh `ai_brain.py`, `BOSS_IDEA.md`, atau `/tmp/wait_for_brain.sh`.

1. Import JSON Restore (`app.js` & `index.html`):
- Tambah input file tersembunyi `#importJsonInput` type `file` accept `.json` dekat tombol ekspor.
- Tambah tombol UI "Pulihkan Data (JSON)" samping tombol "Ekspor JSON".
- Handler `change`: baca via `FileReader.readAsText()`.
- Validasi data JSON: wajib punya key minimal `transactions` atau `budgets`.
- Konfirmasi via dialog konfirmasi sebelum timpa `localStorage`.
- Merge/replace data, perbarui state app, render ulang dashboard, budget, grafik, celengan tanpa reload page total.
- Beri feedback alert/toast sukses atau error skema.

2. Simulasi Harian Celengan Target:
- Form modal celengan target: tambah field `targetDate` (input type `date`).
- Logic: jika `targetDate` diisi dan `targetDate > today`:
  * Hitung selisih hari: `daysLeft = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24))`.
  * Sisa dana: `remaining = targetAmount - currentAmount`.
  * Nominal harian: `dailyNeed = remaining > 0 ? Math.ceil(remaining / daysLeft) : 0`.
- Card celengan: tampilkan chip "Sisa X hari • Butuh Rp Y / hari" jika belum lunas.

3. Peringatan Ambang Budget (75% & 90%):
- Pada kalkulasi progress kategori budget:
  * Ratio pengeluaran >= 0.90: border card/progress bar ubah ke `border-rose-500 bg-rose-500`, badge `Kritis (>90%)`.
  * Ratio >= 0.75 dan < 0.90: border/progress bar `border-amber-500 bg-amber-500`, badge `Waspada (>75%)`.
  * Di atas list budget: render banner peringatan ringkas jika ada minimal 1 kategori tembus >= 75%.

4. Aturan Kode:
- Vanilla JS, native DOM APIs.
- Pertahankan CSS modal rules yang sudah stabil (hindari modal blocking / backdrop lock).
- Jalankan verifikasi manual syntax: `node --check app.js`.