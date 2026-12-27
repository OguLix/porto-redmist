/**
 * KONFIGURASI DATA STATIS BAND REDMIST (RΣDMIST)
 * -------------------------------------------------------------------------
 * Seluruh teks, slide full-screen showcase, daftar lagu Mini Album,
 * galeri dokumentasi, katalog Official Merch, profil 6 personel, dan kontak
 * WhatsApp terpusat di file ini agar mudah diganti mitra kapan saja.
 */

export const REDMIST_DATA = {
  brand: {
    name: 'Redmist',
    wordmark: 'RΣDMIST',
    genre: 'Metalcore',
    city: 'Tasikmalaya, ID',
    timezone: 'Asia/Jakarta',
    affiliation: 'SMK Satya Bhakti',
    foundedDate: '30 Oktober 2023',
    tagline: 'Kabut Merah dari Tasikmalaya.',
    heroLead:
      'Band metalcore independen asal Kota Tasikmalaya di bawah naungan SMK Satya Bhakti. Membawa energi panggung underground lintas kota menuju rilisan Mini Album perdana.',
  },

  /**
   * 4 Slide Full-Screen Showcase (gaya Remix Graphic Designer Carousel)
   * Masing-masing slide dapat dibuka menjadi halaman editorial interaktif.
   */
  showcase: [
    {
      slug: 'mini-album',
      index: '01',
      kicker: 'Upcoming Mini Album · EP Preview',
      title: 'KABUT MERAH',
      subtitle: 'Tiga cuplikan riff Drop-D & breakdown menuju rilisan EP perdana Band Redmist.',
      year: '2026',
      tag: 'Audio Preview & Tracklist',
      accent: '#E11D2E',
      image: '/src/assets/images/mini_album_cover_1798339157374.jpg',
      imageAlt: 'Artwork cover Mini Album Kabut Merah oleh Band Redmist',
    },
    {
      slug: 'live-archive',
      index: '02',
      kicker: 'Live Archive · Stage & Studio',
      title: 'LIVE ARCHIVE',
      subtitle: 'Arsip panggung underground, sesi latihan rutin, dan dokumentasi rekaman studio.',
      year: '2023–2026',
      tag: 'Contact Sheet & Lightbox',
      accent: '#E11D2E',
      image: '/src/assets/images/hero_redmist_stage_1798339157545.jpg',
      imageAlt: 'Penampilan panggung live Band Redmist dalam atmosfer kabut merah crimson',
    },
    {
      slug: 'official-merch',
      index: '03',
      kicker: 'Official Merch · Batch 01',
      title: 'MERCH DROP',
      subtitle: 'Kaos heavyweight washed charcoal dan hoodie crest edisi pre-order untuk mendukung langkah band.',
      year: 'Batch 01',
      tag: 'Lookbook & Pre-Order WA',
      accent: '#E11D2E',
      image: '/src/assets/images/merch_tee_kabut_1798339159553.jpg',
      imageAlt: 'Kaos heavyweight hitam Redmist seri Kabut Merah dengan grafis merah crimson',
    },
    {
      slug: 'manifesto',
      index: '04',
      kicker: 'Band Roster · Tasikmalaya Underground',
      title: 'REDMIST CREW',
      subtitle: 'Cerita di balik nama Kabut Merah, jejak panggung 4 kota, dan 6 personel aktif.',
      year: 'Est. 2023',
      tag: 'Story & 6-Member Roster',
      accent: '#E11D2E',
      image: '/src/assets/images/gallery_live_crowd_1798339157610.jpg',
      imageAlt: 'Energi penonton dan gitaris Band Redmist di venue panggung underground',
    },
  ],

  highlights: [
    { label: 'Berdiri', value: '30 Oktober 2023' },
    { label: 'Genre', value: 'Metalcore / Underground' },
    { label: 'Jejak Panggung', value: 'Tasikmalaya · Bandung · Jakarta · Pangandaran' },
    { label: 'Formasi & Kru', value: '6 Personel Aktif' },
    { label: 'Naungan', value: 'SMK Satya Bhakti (Yayasan Bhakti Taman Arafah)' },
    { label: 'Target Terdekat', value: 'Rilis Mini Album "Kabut Merah"' },
  ],

  socials: [
    {
      id: 'instagram',
      name: 'Instagram',
      handle: '@redmist.official',
      note: 'Dokumentasi panggung & update harian',
      url: 'https://instagram.com/',
    },
    {
      id: 'spotify',
      name: 'Spotify',
      handle: 'Redmist',
      note: 'Streaming rilisan & Mini Album',
      url: 'https://open.spotify.com/',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      handle: 'Redmist Official',
      note: 'Live session, video klip & behind the scene',
      url: 'https://youtube.com/',
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      handle: '@redmist.id',
      note: 'Riff of the Week & potongan panggung',
      url: 'https://tiktok.com/',
    },
  ],

  miniAlbum: {
    status: 'Upcoming Mini Album',
    title: 'Kabut Merah',
    subtitle: 'EP Perdana · Proses Recording & Mixing',
    releaseNote:
      'Dirangkai dari sesi latihan rutin di studio SMK Satya Bhakti dan energi panggung lintas kota. Putar tiga cuplikan riff awal di bawah ini — pemutar otomatis mendukung file MP3 asli saat master rekaman selesai.',
    coverImage: '/src/assets/images/mini_album_cover_1798339157374.jpg',
    coverAlt: 'Artwork cover Mini Album Kabut Merah oleh Band Redmist',
    tracks: [
      {
        number: '01',
        title: 'Kabut Merah (Intro Riff)',
        tag: 'Opening Track · Drop D',
        durationSec: 28,
        bpm: 138,
        preset: 'kabut',
        audioUrl: null,
      },
      {
        number: '02',
        title: 'Hening Sebelum Pecah',
        tag: 'Lead Single Preview · Breakdown',
        durationSec: 32,
        bpm: 124,
        preset: 'pecah',
        audioUrl: null,
      },
      {
        number: '03',
        title: 'Menancap Bendera (Studio Demo)',
        tag: 'Anthem Demo · High Tempo',
        durationSec: 30,
        bpm: 152,
        preset: 'bendera',
        audioUrl: null,
      },
    ],
  },

  story: {
    heading: 'LAHIR DI RUANG LATIHAN SEKOLAH, TUMBUH DI PANGGUNG UNDERGROUND.',
    paragraphs: [
      'Nama Redmist berarti "Kabut Merah"—terinspirasi dari salah satu episode gelap bernuansa mencekam yang diterjemahkan menjadi identitas musikal penuh distorsi dan emosi. Berdiri pada 30 Oktober 2023 di bawah naungan SMK Satya Bhakti (Yayasan Bhakti Taman Arafah), Redmist berlatih mandiri di sela kesibukan sekolah dan pekerjaan.',
      'Bagi kami, musik adalah bahasa universal yang mempertemukan orang-orang asing di depan panggung. Dari acara komunitas, kafe, dan pusat perbelanjaan di Kota Tasikmalaya seperti Kilat Fest di Ruang Ide, Redmist terus melangkah menancapkan bendera ke luar kota mulai dari Bandung, Jakarta, hingga Pangandaran.',
    ],
    quote: '“Musik itu bahasa universal yang bisa mempersatukan orang-orang asing. Kunci kegagalan itu cuma satu: berhenti.”',
    quoteAuthor: 'Redmist — Kota Tasikmalaya',
    studioAddress: 'SMK Satya Bhakti · Jln. Mugarsari Taman, Kec. Tamansari, Kota Tasikmalaya, Jawa Barat 46196',
  },

  lineup: [
    {
      name: 'Ubey',
      initials: 'UB',
      role: 'Guitar · Founder · Songwriter · Producer',
      bio: 'Pendiri sekaligus ketua band yang meracik riff utama, aransemen lagu, dan arah produksi Mini Album Redmist.',
      photo: null,
    },
    {
      name: 'Ara',
      initials: 'AR',
      role: 'Vocals · Contact Person',
      bio: 'Mengisi lini vokal utama setelah awalnya hadir sebagai featuring, sekaligus menjadi kontak resmi konfirmasi acara.',
      photo: null,
    },
    {
      name: 'Rifmal',
      fullName: 'Rifqi',
      initials: 'RF',
      role: 'Drums · Founding Member',
      bio: 'Penjaga tempo dan breakdown sejak hari pertama Redmist berdiri bersama Ubey, mendorong ekspansi panggung luar kota.',
      photo: null,
    },
    {
      name: 'Uus',
      initials: 'US',
      role: 'Bass',
      bio: 'Fondasi low-end yang mengunci beratnya karakter metalcore Redmist di studio latihan maupun di atas panggung.',
      photo: null,
    },
    {
      name: 'Rizki',
      initials: 'RZ',
      role: 'Media · Cinematographer',
      bio: 'Mengabadikan momen manggung, klip behind the scene latihan, dan dokumentasi visual media sosial.',
      photo: null,
    },
    {
      name: 'Razka',
      initials: 'RK',
      role: 'Stage Technician',
      bio: 'Kru panggung yang memastikan kesiapan instrumen, kabel, dan teknis sound sebelum Redmist naik pentas.',
      photo: null,
    },
  ],

  gallery: [
    {
      id: 'stage-main',
      code: 'RM-01',
      title: 'Atmosfer Kabut Merah di Atas Panggung',
      category: 'manggung',
      categoryLabel: 'Manggung',
      location: 'Festival Underground · Tasikmalaya',
      caption: 'Set pembuka penuh kabut merah dan sorot lampu belakang saat membawakan materi menuju Mini Album.',
      image: '/src/assets/images/hero_redmist_stage_1798339157545.jpg',
    },
    {
      id: 'live-crowd',
      code: 'RM-02',
      title: 'Energi Dekat Bersama Penonton',
      category: 'manggung',
      categoryLabel: 'Manggung',
      location: 'Intimate Venue · Kilat Fest & Tur Komunitas',
      caption: 'Momen interaksi langsung di bibir panggung bersama audiens yang ikut mengangkat tangan di tengah breakdown.',
      image: '/src/assets/images/gallery_live_crowd_1798339157610.jpg',
    },
    {
      id: 'studio-recording',
      code: 'RM-03',
      title: 'Sesi Rekaman & Bedah Aransemen EP',
      category: 'recording',
      categoryLabel: 'Recording',
      location: 'Studio Latihan · SMK Satya Bhakti',
      caption: 'Pengambilan trek gitar, drum, dan vokal untuk tiga materi utama Mini Album Kabut Merah.',
      image: '/src/assets/images/gallery_studio_rehearsal_1798339159735.jpg',
    },
    {
      id: 'album-visual',
      code: 'RM-04',
      title: 'Eksplorasi Visual Sampul Kabut Merah',
      category: 'recording',
      categoryLabel: 'Recording',
      location: 'Arahan Artistik · Mini Album',
      caption: 'Konsep visual kabut merah di atas batu obsidian gelap yang menjadi benang merah rilisan perdana Redmist.',
      image: '/src/assets/images/mini_album_cover_1798339157374.jpg',
    },
    {
      id: 'rehearsal-riff',
      code: 'RM-05',
      title: 'Latihan Rutin & Riff of the Week',
      category: 'latihan',
      categoryLabel: 'Latihan',
      location: 'Ruang Latihan · Tamansari, Tasikmalaya',
      caption: 'Sesi pematangan tempo dan transisi antarbagian lagu di sela kesibukan sekolah dan pekerjaan personel.',
      image: '/src/assets/images/gallery_studio_rehearsal_1798339159735.jpg',
    },
  ],

  merch: [
    {
      id: 'tee-kabut-merah',
      code: 'ITEM 01',
      name: '"Kabut Merah" Heavyweight Tee',
      edition: 'Batch 01 · Pre-Order',
      material: 'Cotton Combed 20s Washed Charcoal · Plastisol Crimson',
      price: 'Rp 155.000',
      sizes: ['S', 'M', 'L', 'XL'],
      defaultSize: 'L',
      image: '/src/assets/images/merch_tee_kabut_1798339159553.jpg',
      alt: 'Kaos band heavyweight hitam Redmist seri Kabut Merah dengan grafis merah crimson',
    },
    {
      id: 'hoodie-crest',
      code: 'ITEM 02',
      name: 'RΣDMIST Crimson Crest Hoodie',
      edition: 'Limited Drop · Pre-Order',
      material: 'Cotton Fleece 330gsm Jet Black · Minimal Back Crest',
      price: 'Rp 285.000',
      sizes: ['M', 'L', 'XL'],
      defaultSize: 'L',
      image: '/src/assets/images/merch_hoodie_crest_1798339158085.jpg',
      alt: 'Hoodie hitam heavyweight Redmist dengan emblem geometris merah gelap di punggung',
    },
  ],

  contact: {
    whatsappNumber: '6281200000000',
    whatsappDisplay: '+62 812-xxxx-xxxx (Atur nomor resmi CP di data.js)',
    contactPerson: 'Ara (Vocals & CP) · Ubey (Band Leader)',
    email: 'redmist.tasikmalaya@gmail.com',
    inquiryTypes: [
      'Tawaran Tampil / Gig',
      'Kolaborasi Band & Komunitas',
      'Pre-Order Official Merch',
      'Liputan Media / Sponsor',
    ],
  },
}
