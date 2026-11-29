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
2. Buka database `zaelzo-db` → tab **Console** → salin seluruh isi file **`schema.sql`** lalu klik **Execute** (membuat tabel `users`, `sessions`, dan `orders`).
3. Masuk ke project **Workers & Pages** → **`zaelzo`** → **Settings** → **Bindings** → klik **Add** → pilih **D1 database**:
   - **Variable name:** `DB` *(harus huruf besar `DB`)*
   - **D1 database:** pilih `zaelzo-db`
   - Klik **Save**.
4. *(Opsional untuk API Admin)* Di menu **Settings → Variables and Secrets**, tambahkan Secret bernama `ADMIN_KEY` (isi kata sandi acak buatan Anda) agar Anda bisa membaca/memperbarui status order lewat endpoint `/api/orders` dengan header `X-Admin-Key`.
5. Lakukan **Retry deployment** (atau push commit baru ke GitHub) agar binding `DB` langsung aktif di `https://zaelzo.biz.id`.

---

## 3. Cara Cek & Verifikasi Pesanan Masuk

- Pembeli menyelesaikan checkout → mendapatkan **Kode Unik 3 Digit** (mis. `+Rp 428`) → klik **"Konfirmasi Pembayaran via WhatsApp"** dengan rincian pesanan terisi otomatis.
- Cek mutasi QRIS / BCA / Mandiri sesuai 3 digit terakhir.
- Seluruh daftar pesanan yang masuk juga tersimpan di **Cloudflare Dashboard → D1 → `zaelzo-db` → Tables → `orders`**, sehingga Anda dapat melihat semua order pelanggan kapan saja langsung dari dashboard Cloudflare.
