/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Master Fragrance Catalog & Olfactory Dataset (Varian Bahasa Indonesia)
   ========================================================================== */

window.ZAELZO_CATALOG = (function () {
  const PRODUCTS = [
    {
      id: 'zlz-melati-kedaton',
      slug: 'melati-kedaton',
      number: '01',
      name: 'Melati Kedaton',
      subtitle: 'Extrait de Parfum',
      archetype: 'Sang Anggun',
      tagline: 'Kelopak melati keraton berembun yang dipeluk lembut oleh musk beludru dan cendana putih.',
      story:
        'Terinspirasi oleh ketenangan taman keraton di pagi hari yang berembun, Melati Kedaton memadukan kemurnian melati Nusantara dengan kelopak mawar Damaskus dan sentuhan leci segar. Ditutup oleh white musk dan kayu cendana putih yang lembut, anggun, serta melekat halus sepanjang hari.',
      category: 'Extrait de Parfum',
      gender: 'For Her',
      scentFamily: 'Floral',
      characters: ['Floral', 'Musky', 'Powdery', 'Melati', 'Lembut'],
      concentration: '35% Pure Perfume Oil',
      bpom: 'NA18260604101',
      badge: 'Best Seller',
      badgeType: 'default',
      auraColor: '#E5A39B',
      auraGlow: 'rgba(229, 163, 155, 0.24)',
      rating: 4.95,
      reviewCount: 168,
      image: '/assets/products/product-1.png?v=20261130',
      cutout: '/assets/products/bottle-1-cutout.png?v=20261130',
      gallery: [
        '/assets/products/product-1.png?v=20261130',
        '/assets/labels/label-melati-kedaton.jpg',
        '/assets/editorial/editorial-marble.jpg',
        '/assets/editorial/discovery-coffret.jpg'
      ],
      notes: {
        top: ['Leci Embun', 'Lada Merah Muda', 'Bergamot Segar'],
        heart: ['Melati Kedaton', 'Mawar Damaskus', 'Peony Putih'],
        base: ['White Musk Halus', 'Biji Musk Alami', 'Cendana Putih']
      },
      accords: [
        { name: 'Melati Keraton', pct: 95 },
        { name: 'Musk Beludru', pct: 84 },
        { name: 'Floral Powdery', pct: 76 },
        { name: 'Leci Segar', pct: 60 }
      ],
      performance: {
        longevity: 92,
        longevityLabel: '10–12 Jam',
        sillage: 78,
        sillageLabel: 'Halus – Anggun',
        occasion: 'Harian, Acara Resmi & Makan Malam',
        season: 'Sepanjang Tahun'
      },
      variants: [
        { size: '2ML Vial', price: 29000, compareAt: null, stock: 85 },
        { size: '35ML', price: 269000, compareAt: 329000, stock: 34 },
        { size: '50ML', price: 349000, compareAt: 429000, stock: 26, default: true },
        { size: '100ML', price: 549000, compareAt: 649000, stock: 14 }
      ],
      pairWith: 'cerita-popcorn',
      reviews: [
        {
          author: 'Nadia Kartika',
          city: 'Jakarta Selatan',
          rating: 5,
          date: '14 Nov 2026',
          variant: '50ML',
          text: 'Melatinya sangat modern dan bersih, bukan melati yang berat. Dry-down musk dan cendananya menempel lembut sampai malam di baju.'
        },
        {
          author: 'Clarissa Wijaya',
          city: 'Surabaya',
          rating: 5,
          date: '02 Nov 2026',
          variant: '100ML',
          text: 'Sudah botol kedua. Dipakai ke kantor maupun undangan selalu ditanya pakai parfum apa. Free vial-nya juga bikin langsung jatuh cinta sama Cerita Popcorn.'
        }
      ]
    },
    {
      id: 'zlz-cerita-popcorn',
      slug: 'cerita-popcorn',
      number: '02',
      name: 'Cerita Popcorn',
      subtitle: 'Extrait de Parfum',
      archetype: 'Sang Memikat',
      tagline: 'Popcorn karamel keemasan, mentega panggang hangat, dan vanilla Madagaskar yang memeluk.',
      story:
        'Sebuah nostalgia manis yang diangkat ke tingkat fine perfumery. Cerita Popcorn menangkap kehangatan popcorn karamel renyah dan sentuhan mentega panggang yang gurih, lalu meleleh lembut bersama gula aren, kacang tonka, dan vanilla Madagaskar yang creamy tanpa pernah terasa enek.',
      category: 'Extrait de Parfum',
      gender: 'Unisex',
      scentFamily: 'Gourmand',
      characters: ['Gourmand', 'Manis', 'Hangat', 'Vanilla', 'Karamel'],
      concentration: '38% Pure Perfume Oil',
      bpom: 'NA18260604102',
      badge: 'Signature',
      badgeType: 'bronze',
      auraColor: '#D48A1E',
      auraGlow: 'rgba(205, 162, 81, 0.28)',
      rating: 4.97,
      reviewCount: 214,
      image: '/assets/products/product-2.png?v=20261130',
      cutout: '/assets/products/bottle-2-cutout.png?v=20261130',
      gallery: [
        '/assets/products/product-2.png?v=20261130',
        '/assets/labels/label-cerita-popcorn.jpg',
        '/assets/editorial/hero-campaign.jpg',
        '/assets/editorial/discovery-coffret.jpg'
      ],
      notes: {
        top: ['Popcorn Karamel', 'Mentega Panggang', 'Kulit Jeruk Mandarin'],
        heart: ['Gula Aren Hangat', 'Kacang Tonka', 'Resin Amber Emas'],
        base: ['Vanilla Madagaskar', 'Resin Manis', 'Kayu Cendana Creamy']
      },
      accords: [
        { name: 'Karamel Popcorn', pct: 96 },
        { name: 'Vanilla Creamy', pct: 88 },
        { name: 'Gourmand Hangat', pct: 86 },
        { name: 'Amber Lembut', pct: 72 }
      ],
      performance: {
        longevity: 96,
        longevityLabel: '12–14 Jam',
        sillage: 88,
        sillageLabel: 'Kuat – Memikat',
        occasion: 'Malam Hari, Kencan & Signature Harian',
        season: 'Ruangan AC & Musim Hujan'
      },
      variants: [
        { size: '2ML Vial', price: 29000, compareAt: null, stock: 90 },
        { size: '35ML', price: 289000, compareAt: 349000, stock: 28 },
        { size: '50ML', price: 379000, compareAt: 459000, stock: 22, default: true },
        { size: '100ML', price: 589000, compareAt: 699000, stock: 12 }
      ],
      pairWith: 'hutan-hujan-amazon',
      reviews: [
        {
          author: 'Raka Pradipta',
          city: 'Bandung',
          rating: 5,
          date: '19 Nov 2026',
          variant: '100ML',
          text: 'Gourmand paling berkelas yang pernah saya coba! Aroma popcorn karamelnya unik, gurih-manisnya pas, dan dry-down vanillanya super mewah di ruangan ber-AC.'
        },
        {
          author: 'Aurelia Tan',
          city: 'Jakarta Pusat',
          rating: 5,
          date: '09 Nov 2026',
          variant: '50ML',
          text: 'Layering Cerita Popcorn dengan Melati Kedaton hasilnya benar-benar memukau. Label emboss dan botol kacanya terasa sangat eksklusif.'
        }
      ]
    },
    {
      id: 'zlz-hutan-hujan-amazon',
      slug: 'hutan-hujan-amazon',
      number: '03',
      name: 'Hutan Hujan Amazon',
      subtitle: 'Extrait de Parfum',
      archetype: 'Sang Misterius',
      tagline: 'Gaharu tua yang basah oleh hujan rimba, berpadu asap dupa, lumut kayu, dan nilam pekat.',
      story:
        'Menghadirkan kedalaman rimba tropis selepas hujan deras. Hutan Hujan Amazon membuka dengan kesegaran tanah basah, lada hitam, dan pala sebelum menyelam ke jantung kayu gaharu tua, dupa kemenyan, dan daun pakis gelap yang berakhir dalam jejak lumut ek dan nilam Sumatra yang berwibawa.',
      category: 'Extrait de Parfum',
      gender: 'For Him',
      scentFamily: 'Woody & Oud',
      characters: ['Woody', 'Oud', 'Smoky', 'Earthy', 'Rempah'],
      concentration: '40% Pure Perfume Oil',
      bpom: 'NA18260604103',
      badge: 'Limited Batch',
      badgeType: 'sale',
      auraColor: '#9E3E0B',
      auraGlow: 'rgba(158, 62, 11, 0.28)',
      rating: 4.96,
      reviewCount: 142,
      image: '/assets/products/product-3.png?v=20261130',
      cutout: '/assets/products/bottle-3-cutout.png?v=20261130',
      gallery: [
        '/assets/products/product-3.png?v=20261130',
        '/assets/labels/label-hutan-hujan-amazon.jpg',
        '/assets/editorial/hero-campaign.jpg',
        '/assets/editorial/atelier-ingredients.jpg'
      ],
      notes: {
        top: ['Hujan Rimba', 'Lada Hitam Tumbuk', 'Pala Nusantara'],
        heart: ['Kayu Gaharu Tua', 'Dupa Kemenyan', 'Daun Pakis Gelap'],
        base: ['Lumut Kayu Ek', 'Kayu Asap', 'Nilam Sumatra']
      },
      accords: [
        { name: 'Gaharu Berasap', pct: 95 },
        { name: 'Kayu Rimba Basah', pct: 88 },
        { name: 'Dupa & Resin', pct: 84 },
        { name: 'Nilam Earthy', pct: 78 }
      ],
      performance: {
        longevity: 98,
        longevityLabel: '14+ Jam',
        sillage: 92,
        sillageLabel: 'Jejak Berkarakter',
        occasion: 'Malam Formal, Gala & Kolektor',
        season: 'Malam & Iklim Sejuk'
      },
      variants: [
        { size: '2ML Vial', price: 35000, compareAt: null, stock: 60 },
        { size: '35ML', price: 319000, compareAt: 389000, stock: 18 },
        { size: '50ML', price: 419000, compareAt: 499000, stock: 15, default: true },
        { size: '100ML', price: 649000, compareAt: 789000, stock: 8 }
      ],
      pairWith: 'tepi-pantai',
      reviews: [
        {
          author: 'Dimas Mahendra',
          city: 'Jakarta Barat',
          rating: 5,
          date: '21 Nov 2026',
          variant: '100ML',
          text: 'Hutan Hujan Amazon punya karakter oud dan kayu basah yang kelas dunia—smoky dan earthy tanpa terasa apek. Dua semprot tahan dari sore sampai pagi.'
        },
        {
          author: 'Faisal Hakim',
          city: 'Medan',
          rating: 5,
          date: '11 Nov 2026',
          variant: '50ML',
          text: 'Konsentrasi Extrait 40% ini benar-benar terasa. Warna cairan amber gelap dan label tekstur kayunya sangat berkelas.'
        }
      ]
    },
    {
      id: 'zlz-tepi-pantai',
      slug: 'tepi-pantai',
      number: '04',
      name: 'Tepi Pantai',
      subtitle: 'Extrait de Parfum',
      archetype: 'Sang Tenang',
      tagline: 'Hembusan angin laut jernih, garam samudra mineral, dan jeruk pesisir yang bersih.',
      story:
        'Menangkap rasa lapang saat berdiri di tepian pantai berpasir putih dengan semilir angin samudra. Tepi Pantai memadukan kesegaran lemon pesisir dan kabut garam laut mineral dengan cemara biru serta amber kristal—segar, jernih, dan tetap elegan di cuaca tropis Indonesia.',
      category: 'Extrait de Parfum',
      gender: 'For Him',
      scentFamily: 'Fresh & Aquatic',
      characters: ['Fresh', 'Aquatic', 'Citrus', 'Segar', 'Bersih'],
      concentration: '32% Pure Perfume Oil',
      bpom: 'NA18260604104',
      badge: 'New Arrival',
      badgeType: 'default',
      auraColor: '#66B7CE',
      auraGlow: 'rgba(102, 183, 206, 0.24)',
      rating: 4.92,
      reviewCount: 119,
      image: '/assets/products/product-4.png?v=20261130',
      cutout: '/assets/products/bottle-4-cutout.png?v=20261130',
      gallery: [
        '/assets/products/product-4.png?v=20261130',
        '/assets/labels/label-tepi-pantai.jpg',
        '/assets/editorial/editorial-marble.jpg',
        '/assets/editorial/discovery-coffret.jpg'
      ],
      notes: {
        top: ['Kabut Garam Laut', 'Lemon Pesisir', 'Jeruk Bali Putih'],
        heart: ['Cemara Biru', 'Daun Herbal Segar', 'Bunga Jeruk'],
        base: ['Amber Kristal', 'Kayu Apung', 'Musk Bersih']
      },
      accords: [
        { name: 'Laut Mineral', pct: 94 },
        { name: 'Citrus Segar', pct: 88 },
        { name: 'Cemara Aromatik', pct: 76 },
        { name: 'Amber Bersih', pct: 84 }
      ],
      performance: {
        longevity: 86,
        longevityLabel: '8–10 Jam',
        sillage: 76,
        sillageLabel: 'Jernih & Menyegarkan',
        occasion: 'Kantor, Siang Hari & Liburan',
        season: 'Cuaca Panas & Tropis'
      },
      variants: [
        { size: '2ML Vial', price: 29000, compareAt: null, stock: 95 },
        { size: '35ML', price: 259000, compareAt: 319000, stock: 38 },
        { size: '50ML', price: 339000, compareAt: 419000, stock: 31, default: true },
        { size: '100ML', price: 529000, compareAt: 629000, stock: 19 }
      ],
      pairWith: 'mentari-pagi',
      reviews: [
        {
          author: 'Kevin Santoso',
          city: 'Bali',
          rating: 5,
          date: '23 Nov 2026',
          variant: '100ML',
          text: 'Tepi Pantai adalah parfum fresh terbaik untuk cuaca panas! Garam laut dan bunga jeruknya terasa natural banget, seperti angin laut sungguhan.'
        },
        {
          author: 'Bima Aryo',
          city: 'Jakarta Selatan',
          rating: 5,
          date: '15 Nov 2026',
          variant: '50ML',
          text: 'Sangat aman untuk ke kantor tiap hari tapi tetap meninggalkan kesan mewah. Ketahanannya luar biasa untuk parfum aquatic.'
        }
      ]
    },
    {
      id: 'zlz-mentari-pagi',
      slug: 'mentari-pagi',
      number: '05',
      name: 'Mentari Pagi',
      subtitle: 'Extrait de Parfum',
      archetype: 'Sang Bercahaya',
      tagline: 'Percikan yuzu cerah, daun teh hijau berembun, dan kehangatan kayu cedar keemasan.',
      story:
        'Cahaya matahari pagi Nusantara yang tertangkap di dalam botol kristal. Mentari Pagi membuka dengan keceriaan yuzu segar, jeruk nipis Bali, dan buah pir putih, berpadu halus bersama daun teh hijau, melati pagi, serta akar wangi yang bersih dan membangkitkan semangat.',
      category: 'Extrait de Parfum',
      gender: 'Unisex',
      scentFamily: 'Citrus & Solar',
      characters: ['Citrus', 'Solar', 'Fresh', 'Segar', 'Bersih'],
      concentration: '34% Pure Perfume Oil',
      bpom: 'NA18260604105',
      badge: 'Best Seller',
      badgeType: 'bronze',
      auraColor: '#D6B83C',
      auraGlow: 'rgba(214, 184, 60, 0.24)',
      rating: 4.93,
      reviewCount: 156,
      image: '/assets/products/product-5.png?v=20261130',
      cutout: '/assets/products/bottle-5-cutout.png?v=20261130',
      gallery: [
        '/assets/products/product-5.png?v=20261130',
        '/assets/labels/label-mentari-pagi.jpg',
        '/assets/editorial/editorial-marble.jpg',
        '/assets/editorial/atelier-ingredients.jpg',
        '/assets/editorial/discovery-coffret.jpg'
      ],
      notes: {
        top: ['Yuzu Segar', 'Jeruk Nipis Bali', 'Buah Pir Putih'],
        heart: ['Daun Teh Hijau', 'Melati Pagi', 'Daun Jeruk'],
        base: ['Kayu Cedar Emas', 'Akar Wangi', 'Musk Hangat']
      },
      accords: [
        { name: 'Citrus Berkilau', pct: 95 },
        { name: 'Teh Hijau Segar', pct: 82 },
        { name: 'Melati Pagi', pct: 76 },
        { name: 'Cedar Hangat', pct: 70 }
      ],
      performance: {
        longevity: 88,
        longevityLabel: '9–11 Jam',
        sillage: 76,
        sillageLabel: 'Cerah & Lapang',
        occasion: 'Brunch, Aktivitas Pagi & Travel',
        season: 'Siang Hari & Tropis'
      },
      variants: [
        { size: '2ML Vial', price: 29000, compareAt: null, stock: 88 },
        { size: '35ML', price: 269000, compareAt: 329000, stock: 30 },
        { size: '50ML', price: 349000, compareAt: 429000, stock: 24, default: true },
        { size: '100ML', price: 549000, compareAt: 649000, stock: 16 }
      ],
      pairWith: 'melati-kedaton',
      reviews: [
        {
          author: 'Sasha Permata',
          city: 'Jakarta Utara',
          rating: 5,
          date: '18 Nov 2026',
          variant: '50ML',
          text: 'Mentari Pagi benar-benar menenangkan! Perpaduan yuzu dan teh hijaunya terasa seperti liburan pagi di vila tepi bukit.'
        }
      ]
    },
    {
      id: 'zlz-kotak-penjelajah',
      slug: 'kotak-penjelajah',
      number: '06',
      name: 'Kotak Penjelajah',
      subtitle: 'Set 5 × 2ML Extrait de Parfum',
      archetype: 'Koleksi Lengkap',
      tagline: 'Jelajahi kelima varian Extrait de Parfum ZAELZO sebelum memilih botol penuh favorit Anda.',
      story:
        'Koleksi lengkap kelima varian ikonik ZAELZO (Melati Kedaton, Cerita Popcorn, Hutan Hujan Amazon, Tepi Pantai, dan Mentari Pagi) dalam kotak hitam eksklusif. Dirancang untuk merasakan perkembangan tiap aroma di kulit Anda dari pagi hingga malam—dilengkapi voucher Rp 100.000 untuk pembelian botol penuh berikutnya.',
      category: 'Discovery & Bundles',
      gender: 'Unisex',
      scentFamily: 'Discovery',
      characters: ['Floral', 'Gourmand', 'Woody', 'Oud', 'Fresh', 'Aquatic', 'Citrus'],
      concentration: '5 Varian Extrait · Termasuk Voucher Rp 100K',
      bpom: 'BPOM Certified Set',
      badge: 'Hemat 20%',
      badgeType: 'sale',
      auraColor: '#CDA251',
      auraGlow: 'rgba(205, 162, 81, 0.24)',
      rating: 4.98,
      reviewCount: 289,
      image: '/assets/editorial/discovery-coffret.jpg',
      cutout: '/assets/editorial/discovery-coffret.jpg',
      isCoverImage: true,
      gallery: [
        '/assets/editorial/discovery-coffret.jpg',
        '/assets/editorial/hero-campaign.jpg',
        '/assets/editorial/editorial-marble.jpg'
      ],
      notes: {
        top: ['Melati Kedaton (Floral Musk)', 'Mentari Pagi (Citrus Solar)'],
        heart: ['Tepi Pantai (Aquatic Segar)', 'Cerita Popcorn (Gourmand Karamel)'],
        base: ['Hutan Hujan Amazon (Woody Oud)', '+ Voucher Rp 100.000 Botol Penuh']
      },
      accords: [
        { name: '5 Varian Lengkap', pct: 100 },
        { name: 'Siap Layering', pct: 95 },
        { name: 'Kemasan Hadiah', pct: 98 },
        { name: 'Praktis Dibawa', pct: 100 }
      ],
      performance: {
        longevity: 94,
        longevityLabel: '8–14+ Jam',
        sillage: 85,
        sillageLabel: 'Spektrum Lengkap',
        occasion: 'Eksplorasi, Hadiah & Perjalanan',
        season: 'Sepanjang Tahun'
      },
      variants: [
        { size: '5 × 2ML Discovery Set', price: 139000, compareAt: 175000, stock: 54, default: true },
        { size: '5 × 10ML Collector Vault', price: 499000, compareAt: 625000, stock: 16 }
      ],
      pairWith: 'cerita-popcorn',
      reviews: [
        {
          author: 'Tania Kusuma',
          city: 'Yogyakarta',
          rating: 5,
          date: '24 Nov 2026',
          variant: '5 × 2ML Discovery Set',
          text: 'Kotak Penjelajah super rapi dan mewah untuk kado. Akhirnya bisa mencoba semua varian ZAELZO di kulit sebelum ambil ukuran 100ML.'
        }
      ]
    },
    {
      id: 'zlz-duo-siang-malam',
      slug: 'duo-siang-dan-malam',
      number: '07',
      name: 'Duo Ritual: Siang & Malam',
      subtitle: 'Tepi Pantai + Hutan Hujan Amazon',
      archetype: 'Kurasi Duo',
      tagline: 'Kesegaran angin laut Tepi Pantai untuk siang hari dan kedalaman Hutan Hujan Amazon di malam hari.',
      story:
        'Pasangan kurasi terbaik untuk menemani ritme harian Anda: kesegaran mineral Tepi Pantai yang jernih saat siang hari, dan kedalaman eksotis Hutan Hujan Amazon untuk malam hari—atau kombinasikan keduanya untuk layering khas yang berwibawa.',
      category: 'Discovery & Bundles',
      gender: 'For Him',
      scentFamily: 'Woody & Oud',
      characters: ['Fresh', 'Aquatic', 'Woody', 'Oud', 'Smoky'],
      concentration: '2 Botol Penuh · Hemat Rp 109.000',
      bpom: 'BPOM Certified Duo',
      badge: 'Bundle · -15%',
      badgeType: 'sale',
      auraColor: '#CDA251',
      auraGlow: 'rgba(205, 162, 81, 0.24)',
      rating: 4.96,
      reviewCount: 74,
      image: '/assets/editorial/hero-campaign.jpg',
      cutout: '/assets/editorial/hero-campaign.jpg',
      isCoverImage: true,
      gallery: [
        '/assets/editorial/hero-campaign.jpg',
        '/assets/products/product-4.png?v=20261130',
        '/assets/products/product-3.png?v=20261130'
      ],
      notes: {
        top: ['Garam Laut Mineral', 'Lemon Pesisir', 'Lada Hitam'],
        heart: ['Cemara Biru', 'Kayu Gaharu Tua', 'Dupa Kemenyan'],
        base: ['Amber Kristal', 'Lumut Ek', 'Nilam Sumatra']
      },
      accords: [
        { name: 'Kesegaran Siang', pct: 90 },
        { name: 'Kedalaman Malam', pct: 96 },
        { name: 'Sinergi Layering', pct: 94 }
      ],
      performance: {
        longevity: 95,
        longevityLabel: '10–14 Jam',
        sillage: 86,
        sillageLabel: 'Serbaguna & Kuat',
        occasion: 'Koleksi Lengkap 24 Jam',
        season: 'Sepanjang Tahun'
      },
      variants: [
        { size: '2 × 50ML Duo', price: 649000, compareAt: 758000, stock: 18, default: true },
        { size: '2 × 100ML Duo', price: 999000, compareAt: 1178000, stock: 9 }
      ],
      pairWith: 'kotak-penjelajah',
      reviews: [
        {
          author: 'Hendro Wijaya',
          city: 'Jakarta Selatan',
          rating: 5,
          date: '16 Nov 2026',
          variant: '2 × 50ML Duo',
          text: 'Paket terbaik! Pagi pakai Tepi Pantai, sore ke malam tinggal timpa Hutan Hujan Amazon, transisi aromanya benar-benar menyatu.'
        }
      ]
    },
    {
      id: 'zlz-duo-senja-keemasan',
      slug: 'duo-senja-keemasan',
      number: '08',
      name: 'Duo Ritual: Senja Keemasan',
      subtitle: 'Mentari Pagi + Cerita Popcorn',
      archetype: 'Kurasi Duo',
      tagline: 'Kecerahan yuzu Mentari Pagi berlapis manis hangat karamel Cerita Popcorn.',
      story:
        'Ritual layering favorit komunitas ZAELZO. Kecerahan yuzu dan teh hijau dari Mentari Pagi mengangkat kehangatan popcorn karamel dan vanilla Cerita Popcorn menjadi aura keemasan yang manis, segar, dan memikat sepanjang hari.',
      category: 'Discovery & Bundles',
      gender: 'Unisex',
      scentFamily: 'Gourmand',
      characters: ['Citrus', 'Gourmand', 'Manis', 'Vanilla', 'Hangat'],
      concentration: '2 Botol Penuh · Hemat Rp 109.000',
      bpom: 'BPOM Certified Duo',
      badge: 'Bundle · -15%',
      badgeType: 'sale',
      auraColor: '#D48A1E',
      auraGlow: 'rgba(205, 162, 81, 0.25)',
      rating: 4.97,
      reviewCount: 83,
      image: '/assets/editorial/editorial-marble.jpg',
      cutout: '/assets/editorial/editorial-marble.jpg',
      isCoverImage: true,
      gallery: [
        '/assets/editorial/editorial-marble.jpg',
        '/assets/products/product-5.png?v=20261130',
        '/assets/products/product-2.png?v=20261130'
      ],
      notes: {
        top: ['Yuzu Segar', 'Popcorn Karamel', 'Mentega Panggang'],
        heart: ['Daun Teh Hijau', 'Gula Aren Hangat', 'Kacang Tonka'],
        base: ['Vanilla Madagaskar', 'Kayu Cedar Emas', 'Cendana Creamy']
      },
      accords: [
        { name: 'Gourmand Cerah', pct: 95 },
        { name: 'Citrus Berkilau', pct: 88 },
        { name: 'Harmoni Layering', pct: 98 }
      ],
      performance: {
        longevity: 94,
        longevityLabel: '11–13 Jam',
        sillage: 86,
        sillageLabel: 'Hangat & Bercahaya',
        occasion: 'Signature Layering & Hadiah',
        season: 'Sepanjang Tahun'
      },
      variants: [
        { size: '2 × 50ML Duo', price: 619000, compareAt: 728000, stock: 21, default: true },
        { size: '2 × 100ML Duo', price: 959000, compareAt: 1138000, stock: 11 }
      ],
      pairWith: 'melati-kedaton',
      reviews: [
        {
          author: 'Melisa Gunawan',
          city: 'Tangerang',
          rating: 5,
          date: '20 Nov 2026',
          variant: '2 × 50ML Duo',
          text: 'Kombinasi Mentari Pagi dan Cerita Popcorn bikin semua orang menoleh. Wanginya segar sekaligus creamy hangat.'
        }
      ]
    }
  ];

  const FREE_VIALS = [
    { id: 'vial-melati-kedaton', name: 'Melati Kedaton (2ml)', note: 'Floral · Melati' },
    { id: 'vial-cerita-popcorn', name: 'Cerita Popcorn (2ml)', note: 'Gourmand · Karamel' },
    { id: 'vial-hutan-hujan-amazon', name: 'Hutan Hujan Amazon (2ml)', note: 'Woody · Oud' },
    { id: 'vial-tepi-pantai', name: 'Tepi Pantai (2ml)', note: 'Fresh · Aquatic' },
    { id: 'vial-mentari-pagi', name: 'Mentari Pagi (2ml)', note: 'Citrus · Teh Hijau' }
  ];

  const PROMO_CODES = {
    ZAELZO15: { type: 'percent', value: 15, label: 'Diskon 15% Member Welcome' },
    WELCOME10: { type: 'percent', value: 10, label: 'Diskon 10% Pesanan Pertama' },
    COFFRET100: { type: 'fixed', value: 100000, label: 'Voucher Rp 100.000 Kotak Penjelajah' }
  };

  function getDefaultVariant(product) {
    return product.variants.find((v) => v.default) || product.variants[0];
  }

  function getBySlug(slug) {
    return PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];
  }

  function getById(id) {
    return PRODUCTS.find((p) => p.id === id);
  }

  function getSignatureFive() {
    return PRODUCTS.slice(0, 5);
  }

  function formatIDR(amount) {
    return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
  }

  return {
    PRODUCTS,
    FREE_VIALS,
    PROMO_CODES,
    getDefaultVariant,
    getBySlug,
    getById,
    getSignatureFive,
    formatIDR
  };
})();
