/* ==========================================================================
   ZAELZO — MAISON DE PARFUM
   Master Fragrance Catalog & Olfactory Dataset
   ========================================================================== */

window.ZAELZO_CATALOG = (function () {
  const PRODUCTS = [
    {
      id: 'zlz-rosea',
      slug: 'rosea-velours',
      number: '01',
      name: 'Roséa Velours',
      subtitle: 'Extrait de Parfum',
      archetype: 'The Muse',
      tagline: 'Velvety Damask petals wrapped in luminous cashmere musk.',
      story:
        'Terinspirasi oleh cahaya fajar di atas taman mawar berembun, Roséa Velours memadukan keanggunan kelopak Turkish Damask Rose dengan sentuhan pink pepper yang segar dan jejak white musk selembut sutra. Elegan tanpa pernah terasa berlebihan.',
      category: 'Extrait de Parfum',
      gender: 'For Her',
      scentFamily: 'Floral',
      characters: ['Floral', 'Musky', 'Powdery', 'Rose', 'Soft'],
      concentration: '35% Pure Perfume Oil',
      bpom: 'NA18260604101',
      badge: 'Best Seller',
      badgeType: 'default',
      auraColor: '#E5A39B',
      auraGlow: 'rgba(229, 163, 155, 0.24)',
      rating: 4.94,
      reviewCount: 168,
      image: '/assets/products/product-1.png',
      cutout: '/assets/products/bottle-1-cutout.png',
      gallery: [
        '/assets/products/product-1.png',
        '/assets/editorial/editorial-marble.jpg',
        '/assets/editorial/atelier-ingredients.jpg',
        '/assets/editorial/discovery-coffret.jpg'
      ],
      notes: {
        top: ['Pink Pepper', 'Lychee Dew', 'Calabrian Bergamot'],
        heart: ['Turkish Damask Rose', 'White Peony', 'Cashmere Wood'],
        base: ['Skin White Musk', 'Ambrette Seed', 'Velvet Vanilla']
      },
      accords: [
        { name: 'Velvet Rose', pct: 94 },
        { name: 'Soft Musk', pct: 82 },
        { name: 'Powdery Floral', pct: 74 },
        { name: 'Fresh Lychee', pct: 58 }
      ],
      performance: {
        longevity: 92,
        longevityLabel: '10–12 Jam',
        sillage: 78,
        sillageLabel: 'Moderate – Elegant',
        occasion: 'Day & Intimate Evening',
        season: 'All-Season'
      },
      variants: [
        { size: '2ML Vial', price: 29000, compareAt: null, stock: 85 },
        { size: '35ML', price: 269000, compareAt: 329000, stock: 34 },
        { size: '50ML', price: 349000, compareAt: 429000, stock: 26, default: true },
        { size: '100ML', price: 549000, compareAt: 649000, stock: 14 }
      ],
      pairWith: 'solaris-ambre',
      reviews: [
        {
          author: 'Nadia Kartika',
          city: 'Jakarta Selatan',
          rating: 5,
          date: '14 Nov 2026',
          variant: '50ML',
          text: 'Mawarnya halus banget, tidak menusuk sama sekali. Dry-down cashmere musk-nya menempel sampai malam di baju. Packaging dan botolnya terasa seperti parfum rumah mode Paris.'
        },
        {
          author: 'Clarissa Wijaya',
          city: 'Surabaya',
          rating: 5,
          date: '02 Nov 2026',
          variant: '100ML',
          text: 'Sudah botol kedua. Dipakai ke kantor maupun dinner selalu ditanya pakai parfum apa. Free vial-nya juga bikin jatuh cinta sama Solaris Ambre.'
        }
      ]
    },
    {
      id: 'zlz-solaris',
      slug: 'solaris-ambre',
      number: '02',
      name: 'Solaris Ambre',
      subtitle: 'Extrait de Parfum',
      archetype: 'The Sovereign',
      tagline: 'Molten golden saffron, honeyed amber resin, and Madagascar vanilla.',
      story:
        'Diciptakan untuk menghadirkan aura hangat yang berwibawa dan memikat. Solaris Ambre menyatukan kilau golden saffron dan kapulaga dengan resin amber keemasan yang kaya, berakhir pada pelukan vanilla Madagaskar dan kayu cendana yang tahan lama.',
      category: 'Extrait de Parfum',
      gender: 'Unisex',
      scentFamily: 'Ambery',
      characters: ['Ambery', 'Warm', 'Spicy', 'Vanilla', 'Sweet'],
      concentration: '38% Pure Perfume Oil',
      bpom: 'NA18260604102',
      badge: 'Signature',
      badgeType: 'bronze',
      auraColor: '#D48A1E',
      auraGlow: 'rgba(212, 138, 30, 0.25)',
      rating: 4.96,
      reviewCount: 214,
      image: '/assets/products/product-2.png',
      cutout: '/assets/products/bottle-2-cutout.png',
      gallery: [
        '/assets/products/product-2.png',
        '/assets/editorial/hero-campaign.jpg',
        '/assets/editorial/atelier-ingredients.jpg',
        '/assets/editorial/discovery-coffret.jpg'
      ],
      notes: {
        top: ['Golden Saffron', 'Mandarin Zest', 'Green Cardamom'],
        heart: ['Amber Resin', 'Honeyed Labdanum', 'Orange Blossom'],
        base: ['Madagascar Vanilla', 'Siam Benzoin', 'Mysore Sandalwood']
      },
      accords: [
        { name: 'Golden Amber', pct: 96 },
        { name: 'Warm Spice', pct: 80 },
        { name: 'Resinous Vanilla', pct: 86 },
        { name: 'Creamy Wood', pct: 68 }
      ],
      performance: {
        longevity: 96,
        longevityLabel: '12–14 Jam',
        sillage: 88,
        sillageLabel: 'Strong – Magnetic',
        occasion: 'Evening, Formal & Signature Daily',
        season: 'Rainy & Night'
      },
      variants: [
        { size: '2ML Vial', price: 29000, compareAt: null, stock: 90 },
        { size: '35ML', price: 289000, compareAt: 349000, stock: 28 },
        { size: '50ML', price: 379000, compareAt: 459000, stock: 22, default: true },
        { size: '100ML', price: 589000, compareAt: 699000, stock: 12 }
      ],
      pairWith: 'nocturne-oud',
      reviews: [
        {
          author: 'Raka Pradipta',
          city: 'Bandung',
          rating: 5,
          date: '19 Nov 2026',
          variant: '100ML',
          text: 'Amber paling rapi yang pernah saya coba dari rumah parfum lokal. Hangat, creamy, dan proyeksinya elegan banget di ruangan ber-AC.'
        },
        {
          author: 'Aurelia Tan',
          city: 'Jakarta Pusat',
          rating: 5,
          date: '09 Nov 2026',
          variant: '50ML',
          text: 'Layering Solaris Ambre dengan Roséa Velours hasilnya benar-benar luar biasa mewah. Botol kacanya berat dan kokoh.'
        }
      ]
    },
    {
      id: 'zlz-nocturne',
      slug: 'nocturne-oud',
      number: '03',
      name: 'Nocturne Oud',
      subtitle: 'Extrait de Parfum',
      archetype: 'The Enigmatic',
      tagline: 'Aged Indonesian agarwood steeped in cognac, incense smoke, and dark suede.',
      story:
        'Penghormatan terhadap warisan gaharu Nusantara yang ditafsirkan melalui kacamata haute parfumerie modern. Nocturne Oud membuka dengan aroma cognac gelap dan lada hitam sebelum menyelam ke jantung oud berumur panjang, dupa halus, dan kulit suede yang misterius.',
      category: 'Extrait de Parfum',
      gender: 'For Him',
      scentFamily: 'Woody & Oud',
      characters: ['Woody', 'Smoky', 'Oriental', 'Leather', 'Spicy'],
      concentration: '40% Pure Perfume Oil',
      bpom: 'NA18260604103',
      badge: 'Limited Batch',
      badgeType: 'sale',
      auraColor: '#9E3E0B',
      auraGlow: 'rgba(158, 62, 11, 0.28)',
      rating: 4.95,
      reviewCount: 142,
      image: '/assets/products/product-3.png',
      cutout: '/assets/products/bottle-3-cutout.png',
      gallery: [
        '/assets/products/product-3.png',
        '/assets/editorial/hero-campaign.jpg',
        '/assets/editorial/atelier-ingredients.jpg',
        '/assets/editorial/discovery-coffret.jpg'
      ],
      notes: {
        top: ['Aged Cognac', 'Crushed Black Pepper', 'Nutmeg'],
        heart: ['Indonesian Agarwood', 'Olibanum Incense', 'Dark Suede'],
        base: ['Smoked Ambergris', 'Guaiac Wood', 'Sumatra Patchouli']
      },
      accords: [
        { name: 'Smoky Oud', pct: 95 },
        { name: 'Dark Leather', pct: 84 },
        { name: 'Warm Boozy', pct: 76 },
        { name: 'Incense Resin', pct: 88 }
      ],
      performance: {
        longevity: 98,
        longevityLabel: '14+ Jam',
        sillage: 92,
        sillageLabel: 'Statement Trail',
        occasion: 'Gala, Night Out & Collector',
        season: 'Evening & Cool Climate'
      },
      variants: [
        { size: '2ML Vial', price: 35000, compareAt: null, stock: 60 },
        { size: '35ML', price: 319000, compareAt: 389000, stock: 18 },
        { size: '50ML', price: 419000, compareAt: 499000, stock: 15, default: true },
        { size: '100ML', price: 649000, compareAt: 789000, stock: 8 }
      ],
      pairWith: 'azurea-mare',
      reviews: [
        {
          author: 'Dimas Mahendra',
          city: 'Jakarta Barat',
          rating: 5,
          date: '21 Nov 2026',
          variant: '100ML',
          text: 'Kualitas oud-nya kelas dunia—smoky dan sedikit boozy tanpa bau apek. Dua semprot saja sudah cukup bertahan dari sore sampai pagi.'
        },
        {
          author: 'Faisal Hakim',
          city: 'Medan',
          rating: 5,
          date: '11 Nov 2026',
          variant: '50ML',
          text: 'Extrait 40% ini bukan gimmick. Botol warna cognac-nya kelihatan sangat berkelas di rak koleksi.'
        }
      ]
    },
    {
      id: 'zlz-azurea',
      slug: 'azurea-mare',
      number: '04',
      name: 'Azurea Mare',
      subtitle: 'Extrait de Parfum',
      archetype: 'The Visionary',
      tagline: 'Crisp Amalfi citrus, mineral sea salt mist, and luminous blue cypress.',
      story:
        'Menangkap ketenangan laut biru yang jernih dan udara pesisir yang bersih. Azurea Mare memadukan kesegaran lemon Amalfi dan percikan garam laut mineral dengan kayu cemara biru serta ambroxan kristal—segar, modern, dan tetap berkelas di cuaca tropis.',
      category: 'Extrait de Parfum',
      gender: 'For Him',
      scentFamily: 'Fresh & Aquatic',
      characters: ['Fresh', 'Citrus', 'Aquatic', 'Aromatic', 'Clean'],
      concentration: '32% Pure Perfume Oil',
      bpom: 'NA18260604104',
      badge: 'New Arrival',
      badgeType: 'default',
      auraColor: '#66B7CE',
      auraGlow: 'rgba(102, 183, 206, 0.24)',
      rating: 4.91,
      reviewCount: 119,
      image: '/assets/products/product-4.png',
      cutout: '/assets/products/bottle-4-cutout.png',
      gallery: [
        '/assets/products/product-4.png',
        '/assets/editorial/editorial-marble.jpg',
        '/assets/editorial/atelier-ingredients.jpg',
        '/assets/editorial/discovery-coffret.jpg'
      ],
      notes: {
        top: ['Amalfi Lemon', 'Sea Salt Mist', 'White Grapefruit'],
        heart: ['Blue Cypress', 'Clary Sage', 'Mediterranean Neroli'],
        base: ['Crystal Ambroxan', 'Sun-Bleached Driftwood', 'Clean Musk']
      },
      accords: [
        { name: 'Mineral Aquatic', pct: 92 },
        { name: 'Crisp Citrus', pct: 88 },
        { name: 'Aromatic Cypress', pct: 76 },
        { name: 'Clean Ambroxan', pct: 84 }
      ],
      performance: {
        longevity: 86,
        longevityLabel: '8–10 Jam',
        sillage: 74,
        sillageLabel: 'Crisp & Inviting',
        occasion: 'Office, Tropical Day & Resort',
        season: 'Hot & Humid Weather'
      },
      variants: [
        { size: '2ML Vial', price: 29000, compareAt: null, stock: 95 },
        { size: '35ML', price: 259000, compareAt: 319000, stock: 38 },
        { size: '50ML', price: 339000, compareAt: 419000, stock: 31, default: true },
        { size: '100ML', price: 529000, compareAt: 629000, stock: 19 }
      ],
      pairWith: 'lumiere-dor',
      reviews: [
        {
          author: 'Kevin Santoso',
          city: 'Bali',
          rating: 5,
          date: '23 Nov 2026',
          variant: '100ML',
          text: 'Parfum fresh terbaik untuk cuaca panas! Mineral sea salt dan neroli-nya terasa sangat natural, bukan bau sabun biasa.'
        },
        {
          author: 'Bima Aryo',
          city: 'Jakarta Selatan',
          rating: 5,
          date: '15 Nov 2026',
          variant: '50ML',
          text: 'Sangat aman untuk daily office tapi tetap punya kesan mahal. Longevity-nya mengejutkan untuk parfum fresh.'
        }
      ]
    },
    {
      id: 'zlz-lumiere',
      slug: 'lumiere-dor',
      number: '05',
      name: "Lumière d'Or",
      subtitle: 'Extrait de Parfum',
      archetype: 'The Radiant',
      tagline: 'Sparkling Sicilian citron, white pear, and sunlit jasmine green tea.',
      story:
        'Cahaya matahari pagi yang tertangkap di dalam flakon kristal. Lumière d’Or menghadirkan percikan yuzu dan citron Sisilia yang ceria, berpadu lembut dengan teh hijau, melati sambac, dan kayu cedar keemasan yang bersih serta menenangkan.',
      category: 'Extrait de Parfum',
      gender: 'Unisex',
      scentFamily: 'Citrus & Solar',
      characters: ['Citrus', 'Solar', 'Fresh', 'Fruity', 'Clean'],
      concentration: '34% Pure Perfume Oil',
      bpom: 'NA18260604105',
      badge: 'Best Seller',
      badgeType: 'bronze',
      auraColor: '#D6B83C',
      auraGlow: 'rgba(214, 184, 60, 0.24)',
      rating: 4.93,
      reviewCount: 156,
      image: '/assets/products/product-5.png',
      cutout: '/assets/products/bottle-5-cutout.png',
      gallery: [
        '/assets/products/product-5.png',
        '/assets/editorial/editorial-marble.jpg',
        '/assets/editorial/atelier-ingredients.jpg',
        '/assets/editorial/discovery-coffret.jpg'
      ],
      notes: {
        top: ['Sicilian Citron', 'Japanese Yuzu', 'White Pear'],
        heart: ['Green Tea Leaf', 'Jasmine Sambac', 'Petitgrain'],
        base: ['Golden Cedarwood', 'Haitian Vetiver', 'Solar Musk']
      },
      accords: [
        { name: 'Sparkling Citrus', pct: 95 },
        { name: 'Solar Jasmine', pct: 80 },
        { name: 'Green Tea', pct: 78 },
        { name: 'Warm Cedar', pct: 70 }
      ],
      performance: {
        longevity: 88,
        longevityLabel: '9–11 Jam',
        sillage: 76,
        sillageLabel: 'Radiant Aura',
        occasion: 'Brunch, Daytime Luxury & Travel',
        season: 'Spring & Summer'
      },
      variants: [
        { size: '2ML Vial', price: 29000, compareAt: null, stock: 88 },
        { size: '35ML', price: 269000, compareAt: 329000, stock: 30 },
        { size: '50ML', price: 349000, compareAt: 429000, stock: 24, default: true },
        { size: '100ML', price: 549000, compareAt: 649000, stock: 16 }
      ],
      pairWith: 'rosea-velours',
      reviews: [
        {
          author: 'Sasha Permata',
          city: 'Jakarta Utara',
          rating: 5,
          date: '18 Nov 2026',
          variant: '50ML',
          text: 'Yuzu dan teh hijaunya menenangkan sekali! Wanginya seperti liburan di villa mewah pagi hari.'
        }
      ]
    },
    {
      id: 'zlz-coffret',
      slug: 'discovery-coffret',
      number: '06',
      name: 'The Discovery Coffret',
      subtitle: '5 × 2ML Extrait Set',
      archetype: 'The Anthology',
      tagline: 'Experience all five ZAELZO signature extracts before choosing your full flacon.',
      story:
        'Koleksi lengkap kelima Extrait de Parfum ikonik ZAELZO dalam kotak beludru hitam eksklusif. Dirancang untuk mengeksplorasi karakter setiap aroma di kulit Anda dari pagi hingga malam—dilengkapi voucher Rp 100.000 untuk pembelian botol penuh berikutnya.',
      category: 'Discovery & Bundles',
      gender: 'Unisex',
      scentFamily: 'Discovery',
      characters: ['Floral', 'Ambery', 'Woody', 'Fresh', 'Citrus'],
      concentration: '5 Signature Extracts · Includes Rp 100K Voucher',
      bpom: 'BPOM Certified Set',
      badge: 'Save 20%',
      badgeType: 'sale',
      auraColor: '#B8935A',
      auraGlow: 'rgba(184, 147, 90, 0.22)',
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
        top: ['Roséa Velours (Floral Musk)', 'Lumière d’Or (Solar Citrus)'],
        heart: ['Azurea Mare (Mineral Aquatic)', 'Solaris Ambre (Golden Amber)'],
        base: ['Nocturne Oud (Smoky Agarwood)', '+ Rp 100.000 Full-Bottle Credit']
      },
      accords: [
        { name: 'Complete Wardrobe', pct: 100 },
        { name: 'Layering Ready', pct: 95 },
        { name: 'Gift Presentation', pct: 98 },
        { name: 'Travel Friendly', pct: 100 }
      ],
      performance: {
        longevity: 94,
        longevityLabel: '8–14+ Jam',
        sillage: 85,
        sillageLabel: 'Full Spectrum',
        occasion: 'Discovery, Gifting & Travel',
        season: 'All-Season'
      },
      variants: [
        { size: '5 × 2ML Coffret', price: 139000, compareAt: 175000, stock: 54, default: true },
        { size: '5 × 10ML Collector Vault', price: 499000, compareAt: 625000, stock: 16 }
      ],
      pairWith: 'solaris-ambre',
      reviews: [
        {
          author: 'Tania Kusuma',
          city: 'Yogyakarta',
          rating: 5,
          date: '24 Nov 2026',
          variant: '5 × 2ML Coffret',
          text: 'Kotaknya super rapi dan mewah untuk kado. Akhirnya tahu mana yang paling cocok di kulit saya sebelum beli 100ml.'
        }
      ]
    },
    {
      id: 'zlz-duo-noir',
      slug: 'duo-day-and-night',
      number: '07',
      name: 'Duo Ritual: Day & Night',
      subtitle: 'Azurea Mare + Nocturne Oud',
      archetype: 'Curated Duo',
      tagline: 'Crisp Mediterranean morning paired with smoky Indonesian oud after dusk.',
      story:
        'Pasangan kurasi terbaik untuk menemani ritme harian Anda: kesegaran mineral Azurea Mare saat siang hari, dan kedalaman eksotis Nocturne Oud untuk malam hari—atau kombinasikan keduanya untuk layering khas yang tak terlupakan.',
      category: 'Discovery & Bundles',
      gender: 'For Him',
      scentFamily: 'Woody & Oud',
      characters: ['Fresh', 'Woody', 'Smoky', 'Aquatic', 'Citrus'],
      concentration: '2 Full Flacons · Save Rp 109.000',
      bpom: 'BPOM Certified Duo',
      badge: 'Bundle · -15%',
      badgeType: 'sale',
      auraColor: '#B8935A',
      auraGlow: 'rgba(184, 147, 90, 0.22)',
      rating: 4.96,
      reviewCount: 74,
      image: '/assets/editorial/hero-campaign.jpg',
      cutout: '/assets/editorial/hero-campaign.jpg',
      isCoverImage: true,
      gallery: [
        '/assets/editorial/hero-campaign.jpg',
        '/assets/products/product-4.png',
        '/assets/products/product-3.png'
      ],
      notes: {
        top: ['Amalfi Lemon', 'Sea Salt', 'Aged Cognac'],
        heart: ['Blue Cypress', 'Indonesian Agarwood', 'Incense'],
        base: ['Crystal Ambroxan', 'Dark Suede', 'Guaiac Wood']
      },
      accords: [
        { name: 'Daytime Crispness', pct: 90 },
        { name: 'Nighttime Depth', pct: 96 },
        { name: 'Layering Synergy', pct: 94 }
      ],
      performance: {
        longevity: 95,
        longevityLabel: '10–14 Jam',
        sillage: 86,
        sillageLabel: 'Versatile Power',
        occasion: '24-Hour Complete Wardrobe',
        season: 'All-Season'
      },
      variants: [
        { size: '2 × 50ML Duo', price: 649000, compareAt: 758000, stock: 18, default: true },
        { size: '2 × 100ML Duo', price: 999000, compareAt: 1178000, stock: 9 }
      ],
      pairWith: 'discovery-coffret',
      reviews: [
        {
          author: 'Hendro Wijaya',
          city: 'Jakarta Selatan',
          rating: 5,
          date: '16 Nov 2026',
          variant: '2 × 50ML Duo',
          text: 'Value terbaik! Pagi pakai Azurea, malam tinggal timpa Nocturne Oud, transisi aromanya benar-benar seamless.'
        }
      ]
    },
    {
      id: 'zlz-duo-solar',
      slug: 'duo-golden-hour',
      number: '08',
      name: 'Duo Ritual: Golden Hour',
      subtitle: "Lumière d'Or + Solaris Ambre",
      archetype: 'Curated Duo',
      tagline: 'Radiant Sicilian citron layered over molten golden saffron and vanilla.',
      story:
        'Ritual layering paling digemari oleh komunitas ZAELZO. Kecerahan yuzu dan teh hijau dari Lumière d’Or mengangkat kehangatan amber dan saffron Solaris Ambre menjadi aura keemasan yang memikat sepanjang hari.',
      category: 'Discovery & Bundles',
      gender: 'Unisex',
      scentFamily: 'Ambery',
      characters: ['Citrus', 'Ambery', 'Solar', 'Vanilla', 'Warm'],
      concentration: '2 Full Flacons · Save Rp 109.000',
      bpom: 'BPOM Certified Duo',
      badge: 'Bundle · -15%',
      badgeType: 'sale',
      auraColor: '#D48A1E',
      auraGlow: 'rgba(212, 138, 30, 0.24)',
      rating: 4.97,
      reviewCount: 83,
      image: '/assets/editorial/editorial-marble.jpg',
      cutout: '/assets/editorial/editorial-marble.jpg',
      isCoverImage: true,
      gallery: [
        '/assets/editorial/editorial-marble.jpg',
        '/assets/products/product-5.png',
        '/assets/products/product-2.png'
      ],
      notes: {
        top: ['Sicilian Citron', 'Japanese Yuzu', 'Golden Saffron'],
        heart: ['Jasmine Sambac', 'Amber Resin', 'Orange Blossom'],
        base: ['Madagascar Vanilla', 'Golden Cedar', 'Sandalwood']
      },
      accords: [
        { name: 'Sunlit Amber', pct: 95 },
        { name: 'Sparkling Citrus', pct: 88 },
        { name: 'Layering Harmony', pct: 98 }
      ],
      performance: {
        longevity: 94,
        longevityLabel: '11–13 Jam',
        sillage: 86,
        sillageLabel: 'Warm & Luminous',
        occasion: 'Signature Layering & Gifting',
        season: 'All-Season'
      },
      variants: [
        { size: '2 × 50ML Duo', price: 619000, compareAt: 728000, stock: 21, default: true },
        { size: '2 × 100ML Duo', price: 959000, compareAt: 1138000, stock: 11 }
      ],
      pairWith: 'rosea-velours',
      reviews: [
        {
          author: 'Melisa Gunawan',
          city: 'Tangerang',
          rating: 5,
          date: '20 Nov 2026',
          variant: '2 × 50ML Duo',
          text: 'Kombinasi yang bikin semua orang menoleh. Dapat kotak pita ZAELZO juga, cocok banget untuk hadiah anniversary.'
        }
      ]
    }
  ];

  const FREE_VIALS = [
    { id: 'vial-rosea', name: 'Roséa Velours (2ml)', note: 'Floral · Musk' },
    { id: 'vial-solaris', name: 'Solaris Ambre (2ml)', note: 'Amber · Vanilla' },
    { id: 'vial-nocturne', name: 'Nocturne Oud (2ml)', note: 'Smoky · Oud' },
    { id: 'vial-azurea', name: 'Azurea Mare (2ml)', note: 'Fresh · Aquatic' },
    { id: 'vial-lumiere', name: "Lumière d'Or (2ml)", note: 'Citrus · Solar' }
  ];

  const PROMO_CODES = {
    ZAELZO15: { type: 'percent', value: 15, label: '15% Privé Welcome Offer' },
    WELCOME10: { type: 'percent', value: 10, label: '10% First Order Privilege' },
    COFFRET100: { type: 'fixed', value: 100000, label: 'Rp 100.000 Discovery Credit' }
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
