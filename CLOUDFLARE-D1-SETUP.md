# Panduan Setup Pembayaran & Database Cloudflare D1 — ZAELZO (`zaelzo.biz.id`)

Website ZAELZO kini sudah bersih dari data dummy (akun baru mulai dari **0 order & 0 poin**), mendukung **QRIS Statis + Transfer Bank (BCA/Mandiri) + Kode Unik 3 Digit + Konfirmasi WhatsApp**, dan siap menyimpan akun & pesanan secara permanen di **Cloudflare D1**.

---

## 1. Mengisi Nomor WhatsApp, Gambar QRIS, dan Rekening Bank

Buka file `js/payment-config.js` dan ubah 3 bagian berikut:

1. **Nomor WhatsApp Admin:**
   ```js
   whatsappNumber: '6281234567890', // format 628xxx tanpa + atau spasi
   ```
2. **Gambar QRIS Statis Resmi:**
   - Upload gambar QRIS Anda ke folder `assets/payment/` dengan nama `qris-zaelzo.png`.
   - Ubah `qris.image` di `js/payment-config.js` menjadi `'/assets/payment/qris-zaelzo.png'` dan isi `nmid` asli Anda.
3. **Nomor Rekening Bank:**
   - Ganti `accountNumber` dan `accountHolder` pada daftar `banks` (BCA / Bank Mandiri, atau tambah bank lain bila perlu).

---

## 2. Mengaktifkan Database Permanen di Cloudflare D1 (Gratis)

Tanpa langkah ini, website tetap berjalan mulus (fallback ke penyimpanan lokal browser). Setelah 4 langkah berikut dilakukan, seluruh akun member & pesanan masuk akan tersimpan permanen di database cloud Cloudflare D1:

1. Masuk ke **Cloudflare Dashboard** → **Storage & Databases** → **D1 SQL Database** → klik **Create** → beri nama **`zaelzo-db`**.
2. Buka database `zaelzo-db` → tab **Console** → salin seluruh isi file **`schema.sql`** lalu klik **Execute** (membuat tabel `users`, `sessions`, `orders`, `custom_products`, `stock_overrides`, dan `user_carts`). *(Catatan: tabel admin baru juga otomatis dibuat pada akses pertama jika belum ada.)*
3. Masuk ke project **Workers & Pages** → **`zaelzo`** → **Settings** → **Bindings** → klik **Add** → pilih **D1 database**:
   - **Variable name:** `DB` *(harus huruf besar `DB`)*
   - **D1 database:** pilih `zaelzo-db`
   - Klik **Save**.
4. **Wajib untuk Panel `/admin/`:** Di menu **Settings → Variables and Secrets**, tambahkan Secret bernama **`ADMIN_KEY`** (isi kata sandi rahasia pilihan Anda). Kunci ini digunakan saat membuka **`https://zaelzo.biz.id/admin/`**.
5. Lakukan **Retry deployment** (atau push commit baru ke GitHub) agar binding `DB` dan `ADMIN_KEY` langsung aktif di `https://zaelzo.biz.id`.

---

## 3. Menggunakan Panel Admin (`/admin/`)

Buka **`https://zaelzo.biz.id/admin/`** lalu masukkan `ADMIN_KEY` Anda (jika database D1 belum dihubungkan, mode lokal browser menggunakan PIN default `ZAELZO2026`). Fitur yang tersedia:

- **Produk & Stok:** Tambah produk baru (dengan upload foto otomatis terkompresi, varian ukuran, harga, notes), edit/hapus produk kustom, serta tombol 1-klik **"Tandai Stok Habis"** per produk maupun per ukuran (`2ML / 35ML / 50ML / 100ML`) yang langsung menonaktifkan tombol beli di storefront.
- **Pesanan:** Lihat semua pesanan masuk lengkap dengan alamat Indonesia, kode unik 3 digit, nominal transfer, ubah status (`Menunggu Pembayaran` → `Pembayaran Terverifikasi` → `Dikirim` → `Selesai` / `Dibatalkan`), otomatis tambah poin member saat terverifikasi, serta tombol langsung WhatsApp pembeli.
- **Akun Member:** Lihat seluruh akun terdaftar beserta tier, poin, jumlah pesanan, total belanja, dan isi keranjang aktif masing-masing akun.
- **Keranjang Akun:** Pantau produk apa saja yang sedang dimasukkan ke Shopping Bag oleh setiap akun yang login secara real-time.
