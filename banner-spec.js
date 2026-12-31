(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BannerSpec = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const width = 5000;
  const height = 1000;

  const palette = {
    bgDark: '#06281D',
    bgPrimary: '#0A3E2D',
    bgMid: '#0F5A41',
    bgLight: '#177858',
    surfaceTint: '#EAF3EE',
    photoTint: '#DCEAE3',
    goldMain: '#EAB308',
    goldBright: '#F6CF4E',
    goldDeep: '#C48F0A',
    goldSoft: '#FDF6DC',
    waGreen: '#16A34A',
    white: '#FFFFFF',
    offWhite: '#F7FAF8',
    borderSubtle: '#DBDBDB',
    igNeutralBg: '#EFEFEF',
    igInk: '#262626',
    igMuted: '#737373',
    igBlue: '#0095F6',
    igRed: '#ED4956',
    igGrad1: '#FEDA75',
    igGrad2: '#FA7E1E',
    igGrad3: '#D62976',
    igGrad4: '#962FBF',
    igGrad5: '#4F5BD5',
  };

  const panels = [
    {
      id: 'panel-1-pembuka',
      number: 1,
      name: 'Pembuka (IG Feed)',
      description: 'Header SPMB, post feed Instagram utama untuk foto tim siswa (Campus Of Champions) lengkap dengan action bar, serta 4 kartu prestasi.',
      x: 68,
      y: 0,
      w: 844,
      h: 1000,
      percent: 16.88,
      cmWidth: 84.4,
      theme: 'dark',
    },
    {
      id: 'panel-2-profil',
      number: 2,
      name: 'Profil & Jurusan',
      description: 'Kartu Bio profil Instagram sekolah + Visi + Syarat Pendaftaran + Gelombang 1 & 2 + tombol Follow/Daftar/Kontak, serta 2 IG Post Card Program Keahlian (RPL & TBSM).',
      x: 956,
      y: 0,
      w: 748,
      h: 1000,
      percent: 14.96,
      cmWidth: 74.8,
      theme: 'dark',
    },
    {
      id: 'panel-3-tengah',
      number: 3,
      name: 'Tengah (IG Profile Hero)',
      description: 'Panel paling menonjol (30%): Header profil IG berbingkai Story ring, stat nyata (2/12/A), Akreditasi A, tabs, 3 kartu Beasiswa/Fasilitas/Kegiatan, QR nametag, & 6 kartu kontak.',
      x: 1750,
      y: 0,
      w: 1500,
      h: 1000,
      percent: 30.0,
      cmWidth: 150.0,
      theme: 'hero-light',
    },
    {
      id: 'panel-4-galeri',
      number: 4,
      name: 'Galeri (IG Explore)',
      description: 'Kartu Explore Fasilitas Unggulan (Lapangan, Lab RPL, Lab TBSM) dan kartu Profile Grid Galeri Ekstrakurikuler (9 logo & 7 foto kegiatan ekstrakurikuler).',
      x: 3296,
      y: 0,
      w: 748,
      h: 1000,
      percent: 14.96,
      cmWidth: 74.8,
      theme: 'dark',
    },
    {
      id: 'panel-5-penutup',
      number: 5,
      name: 'Penutup (Highlights)',
      description: '6 Story Highlights bulat Our Partners berbingkai gradasi IG, 3 IG Post Card Prestasi 2026, kartu Alumni & Atlet Pro, dan Grid Galeri Kegiatan (8 foto).',
      x: 4088,
      y: 0,
      w: 844,
      h: 1000,
      percent: 16.88,
      cmWidth: 84.4,
      theme: 'dark',
    },
  ];

  const slots = [
    // ==================== PANEL 1: PEMBUKA (IG FEED) ====================
    { id: 'p1-kicker', panel: 1, kind: 'ig-pill', label: 'Kicker Telah Dibuka', x: 84, y: 66, w: 250, h: 46, r: 23 },
    { id: 'p1-handle-chip', panel: 1, kind: 'handle-chip', label: 'Handle IG', x: 350, y: 66, w: 546, h: 46, r: 23, showInGuide: false },
    { id: 'p1-spmb-title', panel: 1, kind: 'spmb-ig-card', label: 'Judul Besar SPMB', x: 84, y: 128, w: 812, h: 152, r: 20 },
    { id: 'p1-feed-post', panel: 1, kind: 'ig-hero-post', label: 'Post Foto Tim Siswa', x: 84, y: 298, w: 812, h: 432, r: 20 },
    { id: 'p1-reel-1', panel: 1, kind: 'ig-reel-tile', label: 'Prestasi Tim 1 (AFFI)', x: 84, y: 748, w: 194, h: 166, r: 14 },
    { id: 'p1-reel-2', panel: 1, kind: 'ig-reel-tile', label: 'Prestasi Tim 2 (STIA LAN)', x: 290, y: 748, w: 194, h: 166, r: 14 },
    { id: 'p1-reel-3', panel: 1, kind: 'ig-reel-tile', label: 'Prestasi Tim 3 (BEIAM)', x: 496, y: 748, w: 194, h: 166, r: 14 },
    { id: 'p1-reel-4', panel: 1, kind: 'ig-reel-tile', label: 'Prestasi Tim 4 (PA Cup)', x: 702, y: 748, w: 194, h: 166, r: 14 },

    // ==================== PANEL 2: PROFIL & JURUSAN ====================
    { id: 'p2-bio-card', panel: 2, kind: 'ig-bio-card', label: 'Bio & Visi Sekolah', x: 970, y: 66, w: 720, h: 392, r: 20 },
    { id: 'p2-majors-title', panel: 2, kind: 'ig-section-bar', label: 'Judul Program Keahlian', x: 970, y: 476, w: 720, h: 46, r: 14 },
    {
      id: 'p2-major-rpl',
      panel: 2,
      kind: 'ig-major-post',
      label: 'Post Jurusan RPL',
      x: 970,
      y: 536,
      w: 348,
      h: 378,
      r: 20,
      inner: {
        photo: { x: 984, y: 582, w: 320, h: 162, r: 12 },
      },
    },
    {
      id: 'p2-major-tbsm',
      panel: 2,
      kind: 'ig-major-post',
      label: 'Post Jurusan TBSM',
      x: 1342,
      y: 536,
      w: 348,
      h: 378,
      r: 20,
      inner: {
        photo: { x: 1356, y: 582, w: 320, h: 162, r: 12 },
      },
    },

    // ==================== PANEL 3: TENGAH (IG PROFILE HERO 30%) ====================
    { id: 'p3-window-frame', panel: 3, kind: 'ig-hero-window', label: 'Frame Profil Utama', x: 1750, y: 38, w: 1500, h: 924, r: 28, showInGuide: false },
    { id: 'p3-logo', panel: 3, kind: 'ig-avatar-ring', label: 'Avatar Logo Sekolah', x: 1806, y: 95, w: 152, h: 152, r: 76 },
    { id: 'p3-profile-info', panel: 3, kind: 'ig-profile-info', label: 'Nama Sekolah & Stat', x: 1988, y: 94, w: 966, h: 154, r: 18 },
    { id: 'p3-accreditation', panel: 3, kind: 'accreditation-badge', label: 'Akreditasi A', x: 2978, y: 95, w: 216, h: 152, r: 18 },
    { id: 'p3-tabs-bar', panel: 3, kind: 'ig-tabs-bar', label: 'Tabs Profil', x: 1796, y: 254, w: 1408, h: 28, r: 0, showInGuide: false },

    { id: 'p3-box-beasiswa', panel: 3, kind: 'beasiswa-box', label: 'Beasiswa & Potongan', x: 1796, y: 288, w: 446, h: 334, r: 18 },
    { id: 'p3-box-fasilitas', panel: 3, kind: 'fasilitas-box', label: '12 Fasilitas', x: 2277, y: 288, w: 446, h: 334, r: 18 },
    { id: 'p3-box-kegiatan', panel: 3, kind: 'kegiatan-box', label: '5 Kegiatan', x: 2758, y: 288, w: 446, h: 334, r: 18 },

    { id: 'p3-action-strip', panel: 3, kind: 'action-strip', label: 'Strip QR & Kontak', x: 1796, y: 634, w: 1408, h: 258, r: 20, showInGuide: false },
    { id: 'p3-info-callout', panel: 3, kind: 'info-callout', label: 'Info Lebih Lanjut', x: 1818, y: 652, w: 204, h: 86, r: 12, showInGuide: false },
    { id: 'p3-smk-bisa', panel: 3, kind: 'logo-rect', label: 'Logo SMK Bisa-Hebat', x: 1818, y: 748, w: 204, h: 112, r: 14 },
    { id: 'p3-qr', panel: 3, kind: 'ig-qr-nametag', label: 'Kode QR Nametag', x: 2046, y: 650, w: 206, h: 226, r: 16 },
    { id: 'p3-contact-title', panel: 3, kind: 'contact-title', label: 'Judul Kontak Person', x: 2284, y: 650, w: 898, h: 40, r: 12 },
    { id: 'p3-contact-1', panel: 3, kind: 'contact-card', label: 'Kontak 1', x: 2284, y: 700, w: 438, h: 52, r: 12 },
    { id: 'p3-contact-2', panel: 3, kind: 'contact-card', label: 'Kontak 2', x: 2744, y: 700, w: 438, h: 52, r: 12 },
    { id: 'p3-contact-3', panel: 3, kind: 'contact-card', label: 'Kontak 3', x: 2284, y: 762, w: 438, h: 52, r: 12 },
    { id: 'p3-contact-4', panel: 3, kind: 'contact-card', label: 'Kontak 4', x: 2744, y: 762, w: 438, h: 52, r: 12 },
    { id: 'p3-contact-5', panel: 3, kind: 'contact-card', label: 'Kontak 5', x: 2284, y: 824, w: 438, h: 52, r: 12 },
    { id: 'p3-contact-6', panel: 3, kind: 'contact-card', label: 'Web & IG Resmi', x: 2744, y: 824, w: 438, h: 52, r: 12 },
    { id: 'p3-cta-bar', panel: 3, kind: 'p3-cta-bar', label: 'Tombol Daftar Sekarang', x: 1796, y: 902, w: 1408, h: 46, r: 23, showInGuide: false },

    // ==================== PANEL 4: GALERI (IG EXPLORE) ====================
    { id: 'p4-facilities-card', panel: 4, kind: 'ig-explore-card', label: 'Explore Fasilitas Unggulan', x: 3310, y: 66, w: 720, h: 356, r: 20 },
    { id: 'p4-ekskul-card', panel: 4, kind: 'ig-grid-card', label: 'Grid Galeri Ekstrakurikuler', x: 3310, y: 438, w: 720, h: 476, r: 20 },

    // ==================== PANEL 5: PENUTUP (HIGHLIGHTS & POSTS) ====================
    { id: 'p5-partners-title', panel: 5, kind: 'ig-section-bar', label: 'Judul Our Partners', x: 4104, y: 66, w: 812, h: 38, r: 14 },
    { id: 'p5-partner-1', panel: 5, kind: 'ig-story-circle', label: 'Highlight Mitra 1', x: 4104, y: 112, w: 102, h: 102, r: 51 },
    { id: 'p5-partner-2', panel: 5, kind: 'ig-story-circle', label: 'Highlight Mitra 2', x: 4246, y: 112, w: 102, h: 102, r: 51 },
    { id: 'p5-partner-3', panel: 5, kind: 'ig-story-circle', label: 'Highlight Mitra 3', x: 4388, y: 112, w: 102, h: 102, r: 51 },
    { id: 'p5-partner-4', panel: 5, kind: 'ig-story-circle', label: 'Highlight Mitra 4', x: 4530, y: 112, w: 102, h: 102, r: 51 },
    { id: 'p5-partner-5', panel: 5, kind: 'ig-story-circle', label: 'Highlight Mitra 5', x: 4672, y: 112, w: 102, h: 102, r: 51 },
    { id: 'p5-partner-6', panel: 5, kind: 'ig-story-circle', label: 'Highlight Mitra 6', x: 4814, y: 112, w: 102, h: 102, r: 51 },

    { id: 'p5-awards-title', panel: 5, kind: 'ig-section-bar', label: 'Judul Prestasi 2026', x: 4104, y: 224, w: 812, h: 38, r: 14 },
    { id: 'p5-award-1', panel: 5, kind: 'ig-award-post', label: 'Post Prestasi 1', x: 4104, y: 270, w: 258, h: 276, r: 18 },
    { id: 'p5-award-2', panel: 5, kind: 'ig-award-post', label: 'Post Prestasi 2', x: 4381, y: 270, w: 258, h: 276, r: 18 },
    { id: 'p5-award-3', panel: 5, kind: 'ig-award-post', label: 'Post Prestasi 3', x: 4658, y: 270, w: 258, h: 276, r: 18 },

    { id: 'p5-alumni-card', panel: 5, kind: 'ig-alumni-card', label: 'Alumni & Atlet Pro', x: 4104, y: 556, w: 812, h: 116, r: 14 },

    { id: 'p5-kegiatan-title', panel: 5, kind: 'ig-section-bar', label: 'Judul Galeri Kegiatan', x: 4104, y: 682, w: 812, h: 38, r: 14 },
    { id: 'p5-kegiatan-grid', panel: 5, kind: 'ig-kegiatan-grid', label: 'Grid Galeri Kegiatan (8 Foto)', x: 4104, y: 728, w: 812, h: 186, r: 16 },
  ];

  const ornaments = {
    leftPolygons: [
      { points: [[0, 0], [420, 0], [220, 1000], [0, 1000]], fill: '#0F5A41', opacity: 0.24 },
      { points: [[420, 0], [920, 0], [670, 1000], [180, 1000]], fill: '#177858', opacity: 0.14 },
      { points: [[1180, 0], [1750, 0], [1750, 1000], [1420, 1000]], fill: '#06281D', opacity: 0.34 },
      { points: [[0, 0], [42, 0], [0, 200]], fill: '#EAB308', opacity: 0.92 },
      { points: [[0, 820], [104, 1000], [0, 1000]], fill: '#177858', opacity: 0.28 },
    ],
    rightPolygons: [
      { points: [[4580, 0], [5000, 0], [5000, 1000], [4780, 1000]], fill: '#0F5A41', opacity: 0.24 },
      { points: [[4080, 0], [4580, 0], [4820, 1000], [4330, 1000]], fill: '#177858', opacity: 0.14 },
      { points: [[3250, 0], [3820, 0], [3580, 1000], [3250, 1000]], fill: '#06281D', opacity: 0.34 },
      { points: [[4958, 0], [5000, 0], [5000, 200]], fill: '#EAB308', opacity: 0.92 },
      { points: [[5000, 820], [5000, 1000], [4896, 1000]], fill: '#177858', opacity: 0.28 },
    ],
    hairlines: [
      { x1: 64, y1: 0, x2: 0, y2: 315, stroke: '#F6CF4E', width: 2.5, opacity: 0.35 },
      { x1: 1120, y1: 0, x2: 880, y2: 1000, stroke: '#EAB308', width: 2, opacity: 0.18 },
      { x1: 1640, y1: 0, x2: 1410, y2: 1000, stroke: '#F6CF4E', width: 1.5, opacity: 0.14 },
      { x1: 4936, y1: 0, x2: 5000, y2: 315, stroke: '#F6CF4E', width: 2.5, opacity: 0.35 },
      { x1: 3880, y1: 0, x2: 4120, y2: 1000, stroke: '#EAB308', width: 2, opacity: 0.18 },
      { x1: 3360, y1: 0, x2: 3590, y2: 1000, stroke: '#F6CF4E', width: 1.5, opacity: 0.14 },
    ],
    centerPolygons: [
      { points: [[1450, 0], [2200, 0], [1900, 1000], [1220, 1000]], fill: '#177858', opacity: 0.12 },
      { points: [[2800, 0], [3550, 0], [3780, 1000], [3100, 1000]], fill: '#177858', opacity: 0.12 },
    ],
    centerRibbons: [],
    gapDividers: [
      { x: 934, y1: 80, y2: 920 },
      { x: 1727, y1: 80, y2: 920 },
      { x: 3273, y1: 80, y2: 920 },
      { x: 4066, y1: 80, y2: 920 },
    ],
    heroBgPolygons: [],
    topEdgeBarHeight: 10,
    bottomEdgeBarHeight: 10,
    heroBandHeight: 20,
    heroGoldTrimHeight: 6,
  };

  const defaultCopy = {
    // Shared IG identity
    p3Handle: '@smkmhc_clk',
    p1Location: 'Cicalengka, Kab. Bandung',
    p1Hashtags: '#SPMB2027  #SMKMHC  #CampusOfChampions  #SMKBisaHebat',

    // Panel 1
    p1Kicker: 'TELAH DIBUKA',
    p1MainTitle: 'SPMB',
    p1MainSub1: 'SISTEM PENERIMAAN',
    p1MainSub2: 'MURID BARU',
    p1SchoolTag: 'SMK MUTHIA HARAPAN CICALENGKA',
    p1ChampionsLabel: 'CAMPUS OF CHAMPIONS',
    p1ReelTags: ['#Juara1AFFI', '#Juara1STIALAN', '#Juara2BEIAM', '#Juara1PACup'],

    // Panel 2
    p2ReasonsTitle: 'SYARAT & JADWAL SPMB',
    p2PitchLines: [
      'SMK Muthia Harapan Cicalengka (MHC) berkomitmen mencetak',
      'lulusan siap kerja, siap kuliah (UPI & UIN SGD Bandung),',
      'dan berakhlak mulia. Didukung UJIKOM industri, 9 ekskul',
      'aktif, serta prestasi LKS, PMR Jabar & Futsal, MHC adalah',
      'pilihan tepat membangun masa depan gemilang.',
    ],
    p2VisiLabel: 'VISI',
    p2VisiLines: [
      'Terwujudnya SMK yang mampu menciptakan siswa cerdas, berkarakter,',
      'berwawasan global, yang didasari iman dan takwa — Siap Kerja & Kuliah.',
    ],
    p2SyaratTitle: 'SYARAT PENDAFTARAN',
    p2SyaratList: [
      'Lulusan SMP/MTs',
      'Mengisi formulir pendaftaran',
      'Fotokopi Akta Kelahiran',
      'Fotokopi Kartu Keluarga (KK)',
      'Pas Foto Berwarna 3×4 (4 lembar)',
      'Fotokopi Rapor Semester Terakhir',
    ],
    p2Gelombang1Label: 'GELOMBANG 1',
    p2Gelombang1Date: '12 Januari – 8 Mei 2027',
    p2Gelombang2Label: 'GELOMBANG 2',
    p2Gelombang2Date: '11 Mei – 9 Juli 2027',
    p2MajorsTitle: '2 PROGRAM KEAHLIAN',
    p2MajorsTag: '#RPL  •  #TBSM',
    p2RplHandle: '@rpl.mhc',
    p2RplCode: 'RPL',
    p2RplName: 'Rekayasa Perangkat Lunak',
    p2RplDesc: 'Pemrograman, Web & Aplikasi Industri',
    p2TbsmHandle: '@tbsm.mhc',
    p2TbsmCode: 'TBSM',
    p2TbsmName: 'Teknik & Bisnis Sepeda Motor',
    p2TbsmDesc: 'Injeksi, Kelistrikan & Bengkel Modern',

    // Panel 3
    p3SchoolName: 'SMK MUTHIA HARAPAN CICALENGKA',
    p3SchoolSub: 'MENERIMA PENDAFTARAN MURID BARU',
    p3AcademicYear: 'TAHUN AJARAN 2027 / 2028',
    p3CtaLeft: 'DAFTAR SEKARANG',
    p3CtaRight: 'KUOTA TERBATAS!',
    p3AccLabel: 'TERAKREDITASI',
    p3AccGrade: 'A',

    p3BeasiswaTitle: 'BEASISWA',
    p3BeasiswaList: ['Yatim / Piatu', 'Yatim Piatu', 'Prestasi'],
    p3DiscountTitle: 'POTONGAN BIAYA',
    p3DiscountList: [
      'Bagi Pelunasan Gelombang 1',
      'Zonasi < 3 KM',
      'Yatim 70%',
      'Piatu 50%',
      'Ranking 1 – 3 Potongan',
    ],

    p3FasilitasTitle: 'FASILITAS',
    p3FasilitasCol1: [
      'Ruang Kelas Representatif',
      'Lab Komputer 3 Ruangan',
      'Bengkel Praktik 2 Lantai',
      'Sarana Ibadah yang Nyaman',
      'Lapangan Indoor (Dome)',
      'Aula Pertemuan',
    ],
    p3FasilitasCol2: [
      'Ruang Kesenian',
      'Tempat Parkir Luas',
      'Koperasi Sekolah',
      'Kantin',
      'Ruang Bimbingan Konseling',
      'Ruang UKS',
    ],

    p3KegiatanTitle: 'KEGIATAN',
    p3KegiatanList: [
      'Shalat Duha Setiap Hari',
      'Istighosah Rutin',
      'MPLS & LDKS',
      'Kunjungan Industri',
      'Peringatan Hari Besar (PHBI & PHBN)',
      'DIKLATSAR Ekstrakurikuler',
      'MHC Event',
      'Santunan Anak Yatim',
      'Qurban, dll.',
    ],

    p3InfoLine1: 'UNTUK INFORMASI',
    p3InfoLine2: 'LEBIH LANJUT',
    p3ScanLabel: 'SCAN ME',
    p3ContactTitle: 'KONTAK PERSON & MEDIA RESMI',
    p3Contacts: [
      { name: 'Melly Sani', value: '0815-6396-8925', kind: 'wa' },
      { name: 'Banu Supriyadi, S.Pd', value: '0852-2279-8375', kind: 'wa' },
      { name: 'Noviyanti, S.Pd', value: '0812-2183-7609', kind: 'wa' },
      { name: "Siti H Sa'diyah", value: '0895-4083-00906', kind: 'wa' },
      { name: 'Ikbal Hoerul A, S.Pd', value: '0896-5508-7435', kind: 'wa' },
      { name: 'smkmuthiaharapan.sch.id', value: '@smkmhc_clk', kind: 'ig' },
    ],

    // Panel 4
    p4FacilitiesTitle: 'FASILITAS UNGGULAN',
    p4LapanganCaption: 'LAPANGAN OLAHRAGA INDOOR',
    p4LabRplCaption: 'LAB PRAKTIK RPL',
    p4LabTbsmCaption: 'LAB PRAKTIK TBSM',
    p4EkskulTitle: 'GALERI EKSTRAKURIKULER',
    p4EkskulSummaryTitle: '9 EKSTRAKURIKULER',
    p4EkskulSummaryLine1: 'Futsal • Volli • Pramuka • Paskibra • PMR',
    p4EkskulSummaryLine2: 'Katineung • VOSCH • RPL • IKRIMAZ',

    // Panel 5
    p5PartnersTitle: 'OUR PARTNERS',
    p5PartnersTag: 'Story Highlights',
    p5AwardsTitle: 'PRESTASI 2026',
    p5Awards: [
      { rank: 'Juara 3', title: 'LKS IT Software Solution', level: 'Tingkat Kab. Bandung' },
      { rank: 'Juara Umum 3', title: 'Lomba PMR Chexrawala I', level: 'Tingkat Se-Jawa Barat' },
      { rank: 'Juara 2', title: 'Futsal ISFC Pelajar', level: 'Tingkat SMA/K Garut 2026' },
    ],
    p5AlumniTitle: 'ALUMNI & ATLET BERPRESTASI',
    p5AlumniTag: 'PRO FUTSAL & LIGA INDONESIA',
    p5AlumniList: [
      { name: 'ABDUL LATIF ADI TRIANSYAH', desc: 'Persib U19, Persikabo 1973 (Liga 2), Dejan FC (Liga 3)' },
      { name: 'ZAHRA NAFISATUL ILMI', desc: 'Kuda Laut Nusantara Angel (PFL) & Seleknas Timnas Putri' },
      { name: 'MUKAROM MISLUH YUNUS', desc: 'Kuda Laut Nusantara Jakarta (Pro Futsal League)' },
      { name: 'RANI NURFADILLAH', desc: 'Kuda Laut Nusantara Angel Jakarta (Pro Futsal League)' },
    ],
    p5KegiatanTitle: 'GALERI KEGIATAN',
  };

  return {
    width,
    height,
    printCm: { width: 500, height: 100 },
    palette,
    panels,
    slots,
    ornaments,
    defaultCopy,
  };
});
