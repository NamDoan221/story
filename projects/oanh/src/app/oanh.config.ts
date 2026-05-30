/**
 * Single source of truth for Kim Oanh's personal page. Edit values here to
 * personalise — every section reads from this shape.
 */
export interface OanhConfig {
  name: string;
  birthYear: number;
  hometown: { commune: string; province: string };
  tagline: { vi: string; en: string };
  intro: string;
  stats: StatItem[];
  eras: Era[];
  photos: PhotoEntry[];
  /** Filenames of EVERY photo in assets/photos/ — fed to the photo sphere
   *  so the "vũ trụ kỷ niệm" section shows the entire library at once. */
  allPhotos: string[];
  places: PlaceEntry[];
  reflections: ReflectionsBlock;
  signature: SignatureBlock;
}

export interface StatItem {
  value: number;
  suffix?: string;
  label: { vi: string; en: string };
  note?: string;
}

export interface Era {
  range: string;
  chapter: string;
  title: { vi: string; en: string };
  body: { vi: string; en: string };
  annotation?: string;
  moments?: { year: number; text: string }[];
  marginalia?: string[];
  /** Filenames in assets/photos — rendered as a small polaroid strip beside
   *  the era card on the opposite side of the timeline spine. */
  photos?: string[];
}

export interface PhotoEntry {
  id: string;           // 2-digit slot id
  year: number;
  caption: string;
  rotate: number;       // tilt for polaroid feel
}

export interface PlaceEntry {
  name: string;
  region: string;
  year: number;
  note: string;
  motif: 'mountain' | 'wave' | 'lantern' | 'temple' | 'rice' | 'forest' | 'city' | 'cafe' | 'flower';
}

export interface ReflectionsBlock {
  quote: { vi: string; en: string };
  attribution?: string;
  lessons: { num: string; vi: string; en: string }[];
}

export interface SignatureBlock {
  inscription: string;
  setOn: string;
  folio: string;
}

const NOW = new Date();
const BIRTH_YEAR = 2005;

export const OANH: OanhConfig = {
  name: 'Kim Oanh',
  birthYear: BIRTH_YEAR,
  hometown: { commune: 'Trung Sơn', province: 'Tuyên Quang' },
  tagline: {
    vi: 'Hành trình cá nhân',
    en: 'A personal journey',
  },
  intro:
    'Một quyển sổ tay nhỏ — ghi lại những trang đời đã qua, ' +
    'từ làng quê yên ả Trung Sơn đến những chuyến đi xa hôm nay.',

  stats: [
    { value: NOW.getFullYear() - BIRTH_YEAR, suffix: ' năm',
      label: { vi: 'năm đã sống', en: 'years lived' },
      note: 'tính đến hôm nay' },
    { value: 6, label: { vi: 'vùng đất đã đến', en: 'places visited' } },
    { value: 32, label: { vi: 'cuốn sách đã đọc', en: 'books read' } },
    { value: 2, label: { vi: 'hòn đảo đã ghé', en: 'islands visited' },
      note: 'Cô Tô · Quan Lạn' },
    { value: 6, label: { vi: 'người bạn thân thiết', en: 'close friends' } },
    { value: 1, label: { vi: 'cuộc đời', en: 'life' }, note: 'và đang viết tiếp' },
  ],

  eras: [
    {
      range: '2005 — 2011',
      chapter: 'I',
      title: { vi: 'Tuổi thơ Trung Sơn', en: 'Trung Sơn childhood' },
      body: {
        vi:
          'Sinh ra ở Trung Sơn — một làng quê yên ả của Tuyên Quang. ' +
          'Lớn lên giữa đồi chè, ruộng lúa và những buổi chiều thả diều ' +
          'bên triền sông Lô.',
        en:
          'Born in Trung Sơn — a quiet hamlet of Tuyên Quang. Growing up ' +
          'among tea hills, rice fields and afternoons flying kites ' +
          'by the Lô river.',
      },
      annotation: 'đồi chè & sông Lô',
      moments: [
        { year: 2005, text: 'Chào đời, mùa thu Trung Sơn' },
        { year: 2009, text: 'Ngày đầu đến trường mầm non làng' },
      ],
      marginalia: [
        'mùi rơm rạ sau mưa',
        'tiếng chim hót sớm mai',
      ],
      photos: ['s-01.jpg', 's-02.jpg', 's-03.jpg', 's-04.jpg', 's-05.jpg', 's-06.jpg'],
    },
    {
      range: '2011 — 2017',
      chapter: 'II',
      title: { vi: 'Cấp một, hai · trong tỉnh', en: 'School in the province' },
      body: {
        vi:
          'Sáu năm cắp sách qua hai ngôi trường nhỏ của Tuyên Quang. ' +
          'Học rằng sách vở mở rộng cánh cửa — và bạn bè cùng làng ' +
          'là kho báu giấu kín giữa những ngày bình thường.',
        en:
          'Six years at desks across two small Tuyên Quang schools. Learned ' +
          'that books open doors — and friends from the village are the ' +
          'treasure tucked inside ordinary days.',
      },
      annotation: 'sách vở & bạn cùng làng',
      moments: [
        { year: 2011, text: 'Vào lớp 1, chiếc cặp đỏ' },
        { year: 2014, text: 'Lần đầu thi học sinh giỏi' },
        { year: 2017, text: 'Tốt nghiệp cấp 2 trong tỉnh' },
      ],
      marginalia: [
        'bút Thiên Long mực xanh',
        'tiếng trống tan trường',
      ],
      photos: ['s-07.jpg', 's-08.jpg', 's-09.jpg', 's-10.jpg', 's-11.jpg', 's-12.jpg'],
    },
    {
      range: '2017 — 2023',
      chapter: 'III',
      title: { vi: 'Cấp ba & lần đầu xa nhà', en: 'High school, first journeys' },
      body: {
        vi:
          'Ba năm cấp ba ở Tuyên Quang. Tập làm người lớn — và ' +
          'tập đi xa: lần đầu sang Phú Thọ thăm họ hàng, lần đầu ' +
          'đặt chân xuống Hà Nội thấy phố phường khác hẳn cánh đồng quê.',
        en:
          'Three years of high school in Tuyên Quang. Practising adulthood — ' +
          'and practising travel: first visit to Phú Thọ for relatives, ' +
          'first step into Hà Nội — a city utterly unlike the home fields.',
      },
      annotation: 'mơ mộng, thi cử & những chuyến xe',
      moments: [
        { year: 2017, text: 'Vào lớp 10, lớp chọn' },
        { year: 2019, text: 'Lần đầu xuống Hà Nội cùng lớp' },
        { year: 2020, text: 'Mùa thi đầu tiên giữa COVID' },
        { year: 2023, text: 'Tốt nghiệp THPT, đỗ đại học' },
      ],
      marginalia: [
        'những đêm ôn bài',
        'xe khách đêm lên phố',
      ],
      photos: ['s-13.jpg', 's-14.jpg', 's-15.jpg', 's-16.jpg', 's-17.jpg', 's-18.jpg'],
    },
    {
      range: `2023 — ${NOW.getFullYear()}`,
      chapter: 'IV',
      title: { vi: 'Hà Nội & những chuyến đi xa', en: 'Hà Nội and journeys out' },
      body: {
        vi:
          'Sinh viên ở thủ đô. Tuần học giữa Hà Nội, cuối tuần ' +
          'có khi lên Hà Giang đi đèo Mã Pí Lèng, có khi xuống ' +
          'Cô Tô — Quan Lạn nghe sóng. Mỗi chuyến là một trang mới ' +
          'cho cuốn sổ tay nhỏ.',
        en:
          'A university student in the capital. Weekdays in Hà Nội, ' +
          'weekends sometimes climbing Mã Pí Lèng in Hà Giang, sometimes ' +
          'out to Cô Tô — Quan Lạn for the sea. Each trip is a new ' +
          'page for the little notebook.',
      },
      annotation: 'thủ đô · biển đảo · cao nguyên đá',
      moments: [
        { year: 2023, text: 'Lần đầu ra đảo Cô Tô mùa hè' },
        { year: 2024, text: 'Quan Lạn, sóng và cát trắng' },
        { year: 2024, text: 'Hà Giang — Mã Pí Lèng mùa hoa tam giác' },
      ],
      marginalia: [
        'cà phê góc phố cổ',
        'mùi nắng trên cát đảo',
      ],
      photos: ['s-19.jpg', 's-20.jpg', 's-21.jpg', 's-22.jpg', 's-23.jpg', 's-24.jpg'],
    },
  ],

  photos: [
    { id: '01', year: 2007, caption: 'Một sáng Trung Sơn',             rotate: -4 },
    { id: '02', year: 2010, caption: 'Lớp 1, sân trường tiểu học',   rotate:  3 },
    { id: '03', year: 2013, caption: 'Bố mẹ và tôi',                 rotate: -2 },
    { id: '04', year: 2014, caption: 'Đồi chè quê hương',            rotate:  4 },
    { id: '05', year: 2015, caption: 'Em gái',                       rotate: -3 },
    { id: '06', year: 2016, caption: 'Cùng nhóm bạn cấp 2',          rotate:  2 },
    { id: '07', year: 2017, caption: 'Lớp 10 · ngày đầu cấp 3',      rotate: -4 },
    { id: '08', year: 2018, caption: 'Tuyên Quang phố nhỏ',          rotate:  3 },
    { id: '09', year: 2019, caption: 'Phú Thọ · đền Hùng',           rotate: -2 },
    { id: '10', year: 2019, caption: 'Lần đầu Hà Nội phố cổ',        rotate:  4 },
    { id: '11', year: 2020, caption: 'Sinh nhật 15 · mùa COVID',     rotate: -3 },
    { id: '12', year: 2021, caption: 'Hồ Tây mùa thu',               rotate:  3 },
    { id: '13', year: 2022, caption: 'Hà Giang · Mã Pí Lèng',        rotate: -5 },
    { id: '14', year: 2022, caption: 'Hoa tam giác mạch',            rotate:  2 },
    { id: '15', year: 2023, caption: 'Cô Tô · mùa hè đầu xa nhà',    rotate: -3 },
    { id: '16', year: 2023, caption: 'Cô Tô · đêm đầy sao',          rotate:  4 },
    { id: '17', year: 2024, caption: 'Quan Lạn · sóng và cát',       rotate: -2 },
    { id: '18', year: 2024, caption: 'Quan Lạn · chèo SUP',          rotate:  3 },
    { id: '19', year: 2025, caption: 'Cà phê sáng góc phố',          rotate: -4 },
    { id: '20', year: 2026, caption: 'Một sáng Hà Nội hôm nay',      rotate:  3 },
  ],

  /** All 84 filenames in the photos folder — used by the photo sphere to
   *  show every memory at once. Generated from the known p/c/s slot ranges. */
  allPhotos: [
    ...Array.from({ length: 20 }, (_, i) => `p-${String(i + 1).padStart(2, '0')}.jpg`),
    ...Array.from({ length: 30 }, (_, i) => `c-${String(i + 1).padStart(2, '0')}.jpg`),
    ...Array.from({ length: 34 }, (_, i) => `s-${String(i + 1).padStart(2, '0')}.jpg`),
  ],

  places: [
    { name: 'Trung Sơn',     region: 'Tuyên Quang',  year: 2005, motif: 'rice',     note: 'Quê hương, nơi bắt đầu mọi câu chuyện.' },
    { name: 'Phú Thọ',     region: 'đất Tổ',       year: 2019, motif: 'temple',   note: 'Lần đầu sang đất Tổ thăm họ hàng.' },
    { name: 'Hà Nội',      region: 'thủ đô',       year: 2019, motif: 'city',     note: 'Phố phường, ký túc xá, mùi cà phê sáng.' },
    { name: 'Hà Giang',    region: 'cao nguyên đá', year: 2022, motif: 'mountain', note: 'Đèo Mã Pí Lèng & hoa tam giác mạch.' },
    { name: 'Cô Tô',       region: 'Quảng Ninh',   year: 2023, motif: 'wave',     note: 'Đảo xa, sóng vỗ và bầu trời đầy sao.' },
    { name: 'Quan Lạn',    region: 'Quảng Ninh',   year: 2024, motif: 'wave',     note: 'Bãi cát trắng dài, mùa hè không tên.' },
  ],

  reflections: {
    quote: {
      vi: 'Tuổi trẻ chỉ đến một lần — và đó là điều quý nhất của nó.',
      en: 'Youth comes only once — and that is its greatest gift.',
    },
    attribution: 'một suy nghĩ rất riêng',
    lessons: [
      {
        num: 'I',
        vi: 'Quê hương không bao giờ rời đi, dù mình đã đi xa.',
        en: 'Home never leaves, no matter how far we travel.',
      },
      {
        num: 'II',
        vi: 'Bạn bè cũ là vàng. Bạn bè mới là ánh sáng.',
        en: 'Old friends are gold. New friends are light.',
      },
      {
        num: 'III',
        vi: 'Đọc một quyển sách hay còn quý hơn nhiều giờ lướt điện thoại.',
        en: 'One good book is worth more than many hours of scrolling.',
      },
      {
        num: 'IV',
        vi: 'Không cần vội — đường còn dài, chậm rãi mà đi.',
        en: 'No rush — the road is long, walk slowly.',
      },
      {
        num: 'V',
        vi: 'Một cuộc đời nhỏ vẫn xứng đáng được ghi lại.',
        en: 'A small life is still worth recording.',
      },
    ],
  },

  signature: {
    inscription:
      'Quyển sổ tay này được ghi lại bởi chính người trong cuộc — ' +
      'không vì ai đọc, mà vì mỗi trang viết là một cách nhớ.',
    setOn: `Đặt bút tại Trung Sơn, mùa thu ${NOW.getFullYear()}`,
    folio: `Folio · Vol. I · ${NOW.getFullYear()}`,
  },
};
