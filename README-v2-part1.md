# ZAELZO Website v2 · Bagian 1

## Pratinjau lokal

Ekstrak ZIP, buka terminal di folder yang memuat `index.html`, lalu jalankan `python3 server.py`. Buka [beranda](http://localhost:4173/) dan [contoh alamat yang hilang](http://localhost:4173/halaman-tidak-ada/). Jalankan melalui HTTP karena situs memakai jalur aset absolut dari akar domain.

Server lokal melayani halaman statis dan mengembalikan status HTTP 404 untuk halaman yang hilang. Endpoint `/api/` lokal mengembalikan status 501 yang mengaktifkan penyimpanan peramban. Untuk fungsi produksi, ikuti [panduan Cloudflare D1](CLOUDFLARE-D1-SETUP.md) dari proyek awal. Periksa konfigurasi produksi dan pembayaran sebelum menerima pesanan. ZIP ini tidak mengubah fungsi server, skema database, kunci admin, atau konfigurasi pembayaran.

## Struktur

- `css/tokens.css` memuat palet, tipografi variabel, spasi, skala ukuran, dan durasi. `css/base.css` mengatur navigasi, kartu produk, pemilih ukuran, panel keranjang, dan komponen bersama.
- `index.html`, `css/home.css`, dan `js/home.js` memuat lima kampanye, film sesuai permintaan, koleksi, kisah peracikan, pilihan trio, Scent Finder, dan ulasan dari katalog.
- `404.html`, `css/lost.css`, dan `js/lost.js` menampilkan lima botol yang dapat diganti. Tombol, panah keyboard saat fokus ada di karusel, serta usapan horizontal menggunakan pengendali yang sama di `js/ui.js`.
- `js/products.js` tetap menjadi sumber harga, stok, detail aroma, dan kode promosi. Trio memakai tiga varian 50 ml yang tersedia. Kode ZAELZO15 berlaku pada keranjang dan menggantikan kode lama sesuai pemberitahuan di pemilih trio.
- `assets/campaign/` berisi lima visual baru yang dibuat dengan AI berdasarkan referensi botol ZAELZO. Tinjau detail label dan warna dengan sampel fisik sebelum publikasi. `assets/catalog/` berisi WebP dari sepuluh PNG asli yang tetap tersedia di `assets/products/`.

## Gerak dan aksesibilitas

Muat `js/vendor/gsap.min.js`, `js/vendor/ScrollTrigger.min.js`, lalu `js/motion.js` dengan `defer`. Mesin aktif saat DOM siap. Halaman tanpa efek tidak perlu memuat ketiganya.

| Atribut | Perilaku |
| --- | --- |
| `data-intro` | Membuka dua sisi tirai di awal halaman. |
| `data-scene` dan `data-depth` | Gerak berlapis mengikuti penunjuk. Kedalaman dalam piksel, negatif untuk arah sebaliknya. |
| `data-parallax` | Jarak gerak vertikal total dalam persentase saat menggulir. Sisakan ruang gambar di dalam wadah terpotong. |
| `data-curtain` | Membuka foto dari tengah saat mendekati layar. |
| `data-reveal` | Memunculkan teks saat masuk layar. |

Gunakan `ZAELZO_MOTION.swap(from, to, direction)` untuk transisi dua slide yang bertumpuk. Panggil `ZAELZO_MOTION.refresh()` setelah perubahan tata letak. Preferensi pengurangan gerak berlaku langsung. Tanpa GSAP, tombol dan tautan tetap bekerja. Tanpa JavaScript, tautan produk awal, koleksi, dan navigasi pemulihan 404 tetap tersedia.

GSAP dan ScrollTrigger 3.15.1 disertakan dengan [lisensi standar GSAP](https://gsap.com/standard-license/). Teks lisensi Cormorant Garamond dan Plus Jakarta Sans tersedia di `assets/fonts/`.
