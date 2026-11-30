/* ==========================================================================
   ZAELZO — HOUSE OF PERFUME
   Master Fragrance Catalog & Olfactory Dataset (Varian Bahasa Indonesia)
   All 50ML Signature Extrait de Parfum Variants: Rp 80.000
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
      auraColor: '#E2C24D',
      auraGlow: 'rgba(226, 194, 77, 0.26)',
      rating: 4.95,
      reviewCount: 168,
      image: '/assets/products/product-5.png?v=20261201',
      cutout: '/assets/products/bottle-5-cutout.png?v=20261201',
      gallery: [
        '/assets/products/product-5.png?v=20261201',
        '/assets/labels/label-melati-kedaton.jpg',
        '/assets/editorial/campaign-melati-kedaton.jpg?v=20261201',
        '/assets/editorial/campaign-lineup.jpg?v=20261201'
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
        { size: '2ML Vial', price: 12000, compareAt: null, stock: 85 },
        { size: '35ML', price: 60000, compareAt: null, stock: 34 },
        { size: '50ML', price: 80000, compareAt: null, stock: 42, default: true },
        { size: '100ML', price: 145000, compareAt: null, stock: 18 }
      ],
      pairWith: 'cinta-pertama',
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
          variant: '50ML',
          text: 'Sudah botol kedua. Dipakai ke kantor maupun undangan selalu ditanya pakai parfum apa. Free vial-nya juga bikin langsung jatuh cinta sama Cinta Pertama.'
        }
      ]
    },
    {
      id: 'zlz-cinta-pertama',
      slug: 'cinta-pertama',
      number: '02',
      name: 'Cinta Pertama',
      subtitle: 'Extrait de Parfum',
      archetype: 'Sang Romantis',
      tagline: 'Mawar merah muda berembun, peony sutra, dan buah persik manis yang memeluk bak debar cinta pertama.',
      story:
        'Sebuah komposisi feminin yang lembut, romantis, dan tak terlupakan. Cinta Pertama membuka dengan kesegaran leci merah muda, buah persik matang, dan kelopak mawar muda, lalu mekar anggun bersama peony sutra serta magnolia putih sebelum menutup dalam dekapan white musk beludru dan vanilla krim yang memikat sepanjang hari.',
      category: 'Extrait de Parfum',
      gender: 'For Her',
      scentFamily: 'Floral & Romantic',
      characters: ['Floral', 'Feminine', 'Romantis', 'Manis', 'Musky', 'Lembut'],
      concentration: '35% Pure Perfume Oil',
      bpom: 'NA18260604105',
      badge: 'Feminine Favorite',
      badgeType: 'bronze',
      auraColor: '#E99BA5',
      auraGlow: 'rgba(233, 155, 165, 0.28)',
      rating: 4.96,
      reviewCount: 174,
      image: '/assets/products/product-1.png?v=20261201',
      cutout: '/assets/products/bottle-1-cutout.png?v=20261201',
      gallery: [
        '/assets/products/product-1.png?v=20261201',
        '/assets/labels/label-cinta-pertama.jpg?v=20261201',
        '/assets/editorial/editorial-marble.jpg?v=20261201',
        '/assets/editorial/campaign-lineup.jpg?v=20261201'
      ],
      notes: {
        top: ['Leci Merah Muda', 'Buah Persik Manis', 'Kelopak Mawar Muda'],
        heart: ['Peony Sutra', 'Magnolia Putih', 'Raspberry Lembut'],
        base: ['White Musk Beludru', 'Vanilla Krim', 'Kayu Cendana Lembut']
      },
      accords: [
        { name: 'Mawar & Peony', pct: 95 },
        { name: 'Feminin Romantis', pct: 92 },
        { name: 'Buah Persik Manis', pct: 80 },
        { name: 'Musk Beludru', pct: 84 }
      ],
      performance: {
        longevity: 91,
        longevityLabel: '10–12 Jam',
        sillage: 80,
        sillageLabel: 'Lembut & Memikat',
        occasion: 'Kencan, Harian Feminin & Acara Spesial',
        season: 'Sepanjang Tahun'
      },
      variants: [
        { size: '2ML Vial', price: 12000, compareAt: null, stock: 92 },
        { size: '35ML', price: 60000, compareAt: null, stock: 36 },
        { size: '50ML', price: 80000, compareAt: null, stock: 48, default: true },
        { size: '100ML', price: 145000, compareAt: null, stock: 20 }
      ],
      pairWith: 'cerita-popcorn',
      reviews: [
        {
          author: 'Sasha Permata',
          city: 'Jakarta Utara',
          rating: 5,
          date: '18 Nov 2026',
          variant: '50ML',
          text: 'Cinta Pertama benar-benar feminin dan romantis! Aroma peony dan persiknya manis lembut, botol pink-nya cantik banget untuk koleksi meja rias.'
        },
        {
          author: 'Putri Anggraini',
          city: 'Bandung',
          rating: 5,
          date: '12 Nov 2026',
          variant: '50ML',
          text: 'Wangi mawar muda dan musk-nya bikin nyaman seharian, nggak bikin pusing dan tahan lama banget di hijab maupun baju.'
        }
      ]
    },
    {
      id: 'zlz-cerita-popcorn',
      slug: 'cerita-popcorn',
      number: '03',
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
      image: '/assets/products/product-2.png?v=20261201',
      cutout: '/assets/products/bottle-2-cutout.png?v=20261201',
      gallery: [
        '/assets/products/product-2.png?v=20261201',
        '/assets/labels/label-cerita-popcorn.jpg',
        '/assets/editorial/campaign-cerita-popcorn.jpg?v=20261201',
        '/assets/editorial/hero-campaign.jpg?v=20261201'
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
        { size: '2ML Vial', price: 12000, compareAt: null, stock: 90 },
        { size: '35ML', price: 60000, compareAt: null, stock: 28 },
        { size: '50ML', price: 80000, compareAt: null, stock: 38, default: true },
        { size: '100ML', price: 145000, compareAt: null, stock: 16 }
      ],
      pairWith: 'hutan-hujan-amazon',
      reviews: [
        {
          author: 'Raka Pradipta',
          city: 'Bandung',
          rating: 5,
          date: '19 Nov 2026',
          variant: '50ML',
          text: 'Gourmand paling berkelas yang pernah saya coba! Aroma popcorn karamelnya unik, gurih-manisnya pas, dan dry-down vanillanya super mewah di ruangan ber-AC.'
        },
        {
          author: 'Aurelia Tan',
          city: 'Jakarta Pusat',
          rating: 5,
          date: '09 Nov 2026',
          variant: '50ML',
          text: 'Layering Cerita Popcorn dengan Cinta Pertama hasilnya benar-benar memukau. Label emboss dan botol kacanya terasa sangat eksklusif.'
        }
      ]
    },
    {
      id: 'zlz-hutan-hujan-amazon',
      slug: 'hutan-hujan-amazon',
      number: '04',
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
      image: '/assets/products/product-3.png?v=20261201',
      cutout: '/assets/products/bottle-3-cutout.png?v=20261201',
      gallery: [
        '/assets/products/product-3.png?v=20261201',
        '/assets/labels/label-hutan-hujan-amazon.jpg',
        '/assets/editorial/hero-campaign.jpg?v=20261201',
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
        { size: '2ML Vial', price: 12000, compareAt: null, stock: 60 },
        { size: '35ML', price: 60000, compareAt: null, stock: 22 },
        { size: '50ML', price: 80000, compareAt: null, stock: 29, default: true },
        { size: '100ML', price: 145000, compareAt: null, stock: 12 }
      ],
      pairWith: 'tepi-pantai',
      reviews: [
        {
          author: 'Dimas Mahendra',
          city: 'Jakarta Barat',
          rating: 5,
          date: '21 Nov 2026',
          variant: '50ML',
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
      number: '05',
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
      image: '/assets/products/product-4.png?v=20261201',
      cutout: '/assets/products/bottle-4-cutout.png?v=20261201',
      gallery: [
        '/assets/products/product-4.png?v=20261201',
        '/assets/labels/label-tepi-pantai.jpg',
        '/assets/editorial/campaign-tepi-pantai.jpg?v=20261201',
        '/assets/editorial/campaign-lineup.jpg?v=20261201'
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
        { size: '2ML Vial', price: 12000, compareAt: null, stock: 95 },
        { size: '35ML', price: 60000, compareAt: null, stock: 38 },
        { size: '50ML', price: 80000, compareAt: null, stock: 44, default: true },
        { size: '100ML', price: 145000, compareAt: null, stock: 19 }
      ],
      pairWith: 'melati-kedaton',
      reviews: [
        {
          author: 'Kevin Santoso',
          city: 'Bali',
          rating: 5,
          date: '23 Nov 2026',
          variant: '50ML',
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
      id: 'zlz-kotak-penjelajah',
      slug: 'kotak-penjelajah',
      number: '06',
      name: 'Kotak Penjelajah',
      subtitle: 'Set 5 × 2ML Extrait de Parfum',
      archetype: 'Koleksi Lengkap',
      tagline: 'Jelajahi kelima varian Extrait de Parfum ZAELZO sebelum memilih botol penuh favorit Anda.',
      story:
        'Koleksi lengkap kelima varian ikonik ZAELZO (Melati Kedaton, Cinta Pertama, Cerita Popcorn, Hutan Hujan Amazon, dan Tepi Pantai) dalam kotak hitam eksklusif. Dirancang untuk merasakan perkembangan tiap aroma di kulit Anda dari pagi hingga malam—dilengkapi voucher Rp 15.000 untuk pembelian botol 50ML berikutnya.',
      category: 'Discovery & Bundles',
      gender: 'Unisex',
      scentFamily: 'Discovery',
      characters: ['Floral', 'Feminine', 'Gourmand', 'Woody', 'Oud', 'Fresh', 'Aquatic'],
      concentration: '5 Varian Extrait · Termasuk Voucher Rp 15K',
      bpom: 'BPOM Certified Set',
      badge: 'Hemat 18%',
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
        '/assets/editorial/campaign-lineup.jpg?v=20261201',
        '/assets/editorial/hero-campaign.jpg?v=20261201'
      ],
      notes: {
        top: ['Melati Kedaton (Floral Melati)', 'Cinta Pertama (Feminine Mawar)'],
        heart: ['Tepi Pantai (Aquatic Segar)', 'Cerita Popcorn (Gourmand Karamel)'],
        base: ['Hutan Hujan Amazon (Woody Oud)', '+ Voucher Rp 15.000 Botol 50ML']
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
        { size: '5 × 2ML Discovery Set', price: 49000, compareAt: 60000, stock: 54, default: true },
        { size: '5 × 50ML Full Collection', price: 349000, compareAt: 400000, stock: 16 }
      ],
      pairWith: 'cerita-popcorn',
      reviews: [
        {
          author: 'Tania Kusuma',
          city: 'Yogyakarta',
          rating: 5,
          date: '24 Nov 2026',
          variant: '5 × 2ML Discovery Set',
          text: 'Kotak Penjelajah super rapi dan mewah untuk kado. Akhirnya bisa mencoba semua varian ZAELZO di kulit sebelum ambil botol 50ML.'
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
      concentration: '2 Botol 50ML · Hemat Rp 15.000',
      bpom: 'BPOM Certified Duo',
      badge: 'Bundle · Hemat',
      badgeType: 'sale',
      auraColor: '#CDA251',
      auraGlow: 'rgba(205, 162, 81, 0.24)',
      rating: 4.96,
      reviewCount: 74,
      image: '/assets/editorial/hero-campaign.jpg?v=20261201',
      cutout: '/assets/editorial/hero-campaign.jpg?v=20261201',
      isCoverImage: true,
      gallery: [
        '/assets/editorial/hero-campaign.jpg?v=20261201',
        '/assets/products/product-4.png?v=20261201',
        '/assets/products/product-3.png?v=20261201'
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
        { size: '2 × 50ML Duo', price: 145000, compareAt: 160000, stock: 24, default: true },
        { size: '2 × 100ML Duo', price: 259000, compareAt: 290000, stock: 12 }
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
      id: 'zlz-duo-pesona-romantis',
      slug: 'duo-pesona-romantis',
      number: '08',
      name: 'Duo Ritual: Pesona Romantis',
      subtitle: 'Cinta Pertama + Cerita Popcorn',
      archetype: 'Kurasi Duo',
      tagline: 'Kelembutan feminin mawar Cinta Pertama berlapis manis hangat karamel Cerita Popcorn.',
      story:
        'Ritual layering favorit pelanggan ZAELZO. Kelembutan kelopak mawar muda dan peony sutra dari Cinta Pertama berpadu memikat dengan kehangatan popcorn karamel dan vanilla Cerita Popcorn—menciptakan aura feminin yang manis, romantis, dan berkesan sepanjang hari.',
      category: 'Discovery & Bundles',
      gender: 'For Her',
      scentFamily: 'Floral & Romantic',
      characters: ['Floral', 'Feminine', 'Romantis', 'Gourmand', 'Manis', 'Vanilla'],
      concentration: '2 Botol 50ML · Hemat Rp 15.000',
      bpom: 'BPOM Certified Duo',
      badge: 'Bundle · Hemat',
      badgeType: 'sale',
      auraColor: '#E99BA5',
      auraGlow: 'rgba(233, 155, 165, 0.25)',
      rating: 4.97,
      reviewCount: 83,
      image: '/assets/editorial/editorial-marble.jpg?v=20261201',
      cutout: '/assets/editorial/editorial-marble.jpg?v=20261201',
      isCoverImage: true,
      gallery: [
        '/assets/editorial/editorial-marble.jpg?v=20261201',
        '/assets/products/product-1.png?v=20261201',
        '/assets/products/product-2.png?v=20261201'
      ],
      notes: {
        top: ['Leci Merah Muda', 'Buah Persik Manis', 'Popcorn Karamel'],
        heart: ['Peony Sutra', 'Gula Aren Hangat', 'Kacang Tonka'],
        base: ['White Musk Beludru', 'Vanilla Madagaskar', 'Cendana Creamy']
      },
      accords: [
        { name: 'Floral Romantis', pct: 95 },
        { name: 'Gourmand Manis', pct: 90 },
        { name: 'Harmoni Layering', pct: 98 }
      ],
      performance: {
        longevity: 94,
        longevityLabel: '11–13 Jam',
        sillage: 86,
        sillageLabel: 'Hangat & Romantis',
        occasion: 'Signature Layering & Hadiah',
        season: 'Sepanjang Tahun'
      },
      variants: [
        { size: '2 × 50ML Duo', price: 145000, compareAt: 160000, stock: 26, default: true },
        { size: '2 × 100ML Duo', price: 259000, compareAt: 290000, stock: 14 }
      ],
      pairWith: 'melati-kedaton',
      reviews: [
        {
          author: 'Melisa Gunawan',
          city: 'Tangerang',
          rating: 5,
          date: '20 Nov 2026',
          variant: '2 × 50ML Duo',
          text: 'Kombinasi Cinta Pertama dan Cerita Popcorn bikin semua orang menoleh. Wanginya feminin lembut sekaligus creamy hangat.'
        }
      ]
    }
  ];

  const FREE_VIALS = [
    { id: 'vial-melati-kedaton', name: 'Melati Kedaton (2ml)', note: 'Floral · Melati' },
    { id: 'vial-cinta-pertama', name: 'Cinta Pertama (2ml)', note: 'Feminine · Mawar Peony' },
    { id: 'vial-cerita-popcorn', name: 'Cerita Popcorn (2ml)', note: 'Gourmand · Karamel' },
    { id: 'vial-hutan-hujan-amazon', name: 'Hutan Hujan Amazon (2ml)', note: 'Woody · Oud' },
    { id: 'vial-tepi-pantai', name: 'Tepi Pantai (2ml)', note: 'Fresh · Aquatic' }
  ];

  const PROMO_CODES = {
    ZAELZO15: { type: 'percent', value: 15, label: 'Diskon 15% Member Welcome' },
    WELCOME10: { type: 'percent', value: 10, label: 'Diskon 10% Pesanan Pertama' },
    PENJELAJAH15: { type: 'fixed', value: 15000, label: 'Voucher Rp 15.000 Kotak Penjelajah' }
  };

  const BASE_PRODUCTS = JSON.parse(JSON.stringify(PRODUCTS));
  const STORAGE_KEYS = {
    CUSTOM_PRODUCTS: 'zaelzo_admin_custom_products_v1',
    STOCK_OVERRIDES: 'zaelzo_admin_stock_overrides_v1'
  };
  const catalogListeners = new Set();

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function readLocal(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeLocal(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* ignore quota errors */
    }
  }

  function getLocalCatalogOverrides() {
    return {
      customProducts: readLocal(STORAGE_KEYS.CUSTOM_PRODUCTS, []),
      stockOverrides: readLocal(STORAGE_KEYS.STOCK_OVERRIDES, {})
    };
  }

  function isVariantOutOfStock(product, variant) {
    if (!product || !variant) return true;
    if (product.soldOut) return true;
    if (variant.soldOut) return true;
    return Number(variant.stock) <= 0;
  }

  function isProductSoldOut(product) {
    if (!product) return true;
    if (product.soldOut) return true;
    const vars = Array.isArray(product.variants) ? product.variants : [];
    if (!vars.length) return true;
    return vars.every((v) => isVariantOutOfStock(product, v));
  }

  function applyCatalogOverrides({ customProducts, stockOverrides, persist = false } = {}) {
    const currentLocal = getLocalCatalogOverrides();
    const customList = Array.isArray(customProducts)
      ? customProducts
      : currentLocal.customProducts;
    const overrides =
      stockOverrides && typeof stockOverrides === 'object'
        ? stockOverrides
        : currentLocal.stockOverrides;

    if (persist) {
      writeLocal(STORAGE_KEYS.CUSTOM_PRODUCTS, customList);
      writeLocal(STORAGE_KEYS.STOCK_OVERRIDES, overrides);
    }

    const baseClone = clone(BASE_PRODUCTS);
    const customClone = clone(customList).map((p) => ({ ...p, isCustom: true }));
    const merged = [...baseClone, ...customClone].map((p) => {
      const ov = overrides[p.id];
      const next = { ...p, soldOut: Boolean(p.soldOut) };
      if (ov) {
        if (typeof ov.soldOut === 'boolean') next.soldOut = ov.soldOut;
        if (ov.variants && typeof ov.variants === 'object') {
          next.variants = (next.variants || []).map((v) => {
            const vOv = ov.variants[v.size];
            if (!vOv) return v;
            const st = Math.max(0, Math.round(Number(vOv.stock) ?? Number(v.stock) ?? 0));
            return {
              ...v,
              stock: st,
              soldOut: Boolean(vOv.soldOut) || st <= 0
            };
          });
        }
      }
      return next;
    });

    PRODUCTS.splice(0, PRODUCTS.length, ...merged);
    catalogListeners.forEach((fn) => {
      try {
        fn(PRODUCTS);
      } catch (err) {
        console.error(err);
      }
    });
    return PRODUCTS;
  }

  function onCatalogUpdate(fn) {
    catalogListeners.add(fn);
    return () => catalogListeners.delete(fn);
  }

  async function syncRemoteCatalog() {
    try {
      const res = await fetch('/api/catalog', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) return { synced: false };
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) return { synced: false };
      const data = await res.json();
      if (!data || !data.ok) return { synced: false };
      applyCatalogOverrides({
        customProducts: Array.isArray(data.customProducts) ? data.customProducts : [],
        stockOverrides: data.stockOverrides || {},
        persist: true
      });
      return { synced: true, data };
    } catch {
      return { synced: false };
    }
  }

  // Apply cached/local overrides immediately before initial page scripts mount
  applyCatalogOverrides({ persist: false });
  // Refresh from Cloudflare D1 asynchronously when deployed
  if (typeof window !== 'undefined' && typeof fetch === 'function') {
    syncRemoteCatalog();
  }

  function getDefaultVariant(product) {
    const def = product.variants.find((v) => v.default) || product.variants[0];
    if (!isVariantOutOfStock(product, def)) return def;
    const firstAvail = product.variants.find((v) => !isVariantOutOfStock(product, v));
    return firstAvail || def;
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

  function formatIDRHTML(amount) {
    return `<span class="nominal-num">${formatIDR(amount)}</span>`;
  }

  return {
    BASE_PRODUCTS,
    PRODUCTS,
    FREE_VIALS,
    PROMO_CODES,
    STORAGE_KEYS,
    getDefaultVariant,
    getBySlug,
    getById,
    getSignatureFive,
    isVariantOutOfStock,
    isProductSoldOut,
    getLocalCatalogOverrides,
    applyCatalogOverrides,
    syncRemoteCatalog,
    onCatalogUpdate,
    formatIDR,
    formatIDRHTML
  };
})();
