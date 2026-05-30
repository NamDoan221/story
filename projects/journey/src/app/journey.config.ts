/**
 * Single source of truth for the journey's content. Edit values here to
 * personalise the page — each section reads from this shape.
 */
export interface JourneyConfig {
  name: string;
  birthYear: number;
  tagline: { vi: string; en: string };
  intro: string;
  stats: StatItem[];
  eras: Era[];
  photos: PhotoEntry[];
  places: PlaceEntry[];
  reflections: ReflectionsBlock;
  colophon: ColophonBlock;
}

export interface PhotoEntry {
  /** 2-digit slot id; image path is `assets/photos/p-NN.jpg` */
  id: string;
  year: number;
  caption: string;
  /** Visual tilt in degrees, for scrapbook feel */
  rotate: number;
}

export interface PlaceEntry {
  /** Vietnamese place name */
  name: string;
  /** Short region/country tag, e.g. "Phú Thọ" or "Vietnam" */
  region: string;
  /** Year first visited */
  year: number;
  /** Short note about the place */
  note: string;
  /** Mini decorative motif — one of a small fixed set */
  motif: 'mountain' | 'wave' | 'lantern' | 'temple' | 'rice' | 'forest' | 'city' | 'cafe';
}

export interface ReflectionsBlock {
  /** Big pull-quote at the top of the section */
  quote: { vi: string; en: string };
  /** Optional attribution under the quote */
  attribution?: string;
  /** A handful of lessons learned across the eras */
  lessons: { num: string; vi: string; en: string }[];
}

export interface ColophonBlock {
  /** Closing inscription, line-broken */
  inscription: string;
  /** "Set on" date label */
  setOn: string;
  /** Folio / volume tag — pure decoration */
  folio: string;
}

export interface StatItem {
  value: number;
  suffix?: string;
  label: { vi: string; en: string };
  note?: string;
}

export interface Era {
  /** Year range label, e.g. "1998 — 2004" */
  range: string;
  /** Roman numeral chapter number */
  chapter: string;
  title: { vi: string; en: string };
  body: { vi: string; en: string };
  /** A short hand-written annotation overlaid on the era card */
  annotation?: string;
  /** Key moments — short bullets under the body */
  moments?: { year: number; text: string }[];
  /** Side-note marginalia — short handwritten remarks in the outer margin */
  marginalia?: string[];
}

const NOW = new Date();
const BIRTH_YEAR = 2000;

export const JOURNEY: JourneyConfig = {
  name: 'Doãn Nam',
  birthYear: BIRTH_YEAR,
  tagline: {
    vi: 'Hành trình cá nhân',
    en: 'A personal journey',
  },
  intro:
    'Tập atlas những năm tháng đã đi qua — ghi lại các chương, ' +
    'các con số và những khoảnh khắc làm nên người hôm nay.',

  stats: [
    { value: NOW.getFullYear() - BIRTH_YEAR, suffix: ' năm',
      label: { vi: 'năm đã sống', en: 'years lived' },
      note: 'tính đến hôm nay' },
    { value: 12, label: { vi: 'thành phố đã đến', en: 'cities visited' } },
    { value: 47, label: { vi: 'cuốn sách đã đọc', en: 'books read' } },
    { value: 3, label: { vi: 'lần chuyển nhà', en: 'moves' } },
    { value: 8, label: { vi: 'người bạn lâu năm', en: 'long-time friends' } },
    { value: 1, label: { vi: 'cuộc đời', en: 'life' }, note: 'và đang viết tiếp' },
  ],

  eras: [
    {
      range: '2000 — 2006',
      chapter: 'I',
      title: { vi: 'Tuổi thơ', en: 'Childhood' },
      body: {
        vi:
          'Sinh ra ở một làng quê yên ả của Phú Thọ, lớn lên giữa đồng lúa và ' +
          'những buổi chiều thả diều. Đó là chương đầu — chương không cần ' +
          'mở mắt cũng nhớ.',
        en:
          'Born in a quiet village of Phú Thọ, growing up among rice fields ' +
          'and afternoons spent flying kites. The first chapter — the one ' +
          'remembered without needing to look.',
      },
      annotation: 'đồng lúa & diều giấy',
      moments: [
        { year: 2000, text: 'Chào đời, mùa thu' },
        { year: 2005, text: 'Lần đầu tiên ra thị xã' },
      ],
      marginalia: [
        'mùi rơm rạ sau mưa',
        'tiếng dế gáy đêm hè',
      ],
    },
    {
      range: '2006 — 2018',
      chapter: 'II',
      title: { vi: 'Thời học sinh', en: 'School years' },
      body: {
        vi:
          'Mười hai năm ngồi học, ba cấp ba ngôi trường. Học được rằng ' +
          'cuộc đời không phải chỉ là điểm số — nhưng điểm số mở cánh cửa ' +
          'đầu tiên.',
        en:
          'Twelve years at desks across three schools. Learned that life ' +
          'is more than grades — but grades opened the first doors.',
      },
      annotation: 'mười hai năm bút mực',
      moments: [
        { year: 2012, text: 'Vào cấp 2, gặp người bạn thân đầu tiên' },
        { year: 2015, text: 'Tham gia thi học sinh giỏi Toán' },
        { year: 2018, text: 'Tốt nghiệp THPT, đỗ đại học' },
      ],
      marginalia: [
        'chiếc bút Thiên Long mực xanh',
        'tiếng trống tan trường',
      ],
    },
    {
      range: '2018 — 2022',
      chapter: 'III',
      title: { vi: 'Đại học', en: 'University' },
      body: {
        vi:
          'Hà Nội — thành phố lớn đầu tiên. Học công nghệ, biết viết ' +
          'những dòng code đầu tiên, tập làm người lớn trong căn phòng ' +
          'trọ 18m².',
        en:
          'Hanoi — the first big city. Studied tech, wrote the first ' +
          'lines of code, learned adulthood in an 18m² rented room.',
      },
      annotation: 'những dòng code đầu tiên',
      moments: [
        { year: 2018, text: 'Nhập trường, ngày đầu nhìn Hồ Tây' },
        { year: 2020, text: 'Project đầu tiên — một website nhỏ' },
        { year: 2022, text: 'Tốt nghiệp giữa mùa dịch' },
      ],
      marginalia: [
        'mì gói lúc 2 giờ sáng',
        'cà phê đen, không đường',
      ],
    },
    {
      range: '2022 — 2026',
      chapter: 'IV',
      title: { vi: 'Bước vào nghề', en: 'Into the craft' },
      body: {
        vi:
          'Công việc đầu tiên, đồng nghiệp đầu tiên, deadline đầu tiên. ' +
          'Học cách thất bại và đứng dậy — không qua sách, mà qua đêm ' +
          'thức trắng để debug.',
        en:
          'First job, first colleagues, first deadlines. Learned to fail ' +
          'and stand back up — not through books, but through nights ' +
          'spent debugging.',
      },
      annotation: 'cà phê & deadline',
      moments: [
        { year: 2022, text: 'Ký hợp đồng đầu tiên' },
        { year: 2024, text: 'Lên team lead' },
        { year: 2025, text: 'Tự build dự án đầu tiên cho riêng mình' },
      ],
      marginalia: [
        'đêm dài, màn hình sáng',
        'commit cuối cùng của ngày',
      ],
    },
    {
      range: `2026 — ${NOW.getFullYear()}`,
      chapter: 'V',
      title: { vi: 'Hiện tại', en: 'The present' },
      body: {
        vi:
          'Vẫn đang đi. Vẫn đang viết tiếp những trang mới của atlas ' +
          'này — một cuộc đời, không vội vàng.',
        en:
          'Still walking. Still adding new pages to this atlas — ' +
          'one life, in no hurry.',
      },
      annotation: 'và còn nữa…',
    },
  ],

  photos: [
    { id: '01', year: 2005, caption: 'Bố mẹ & tôi · Phú Thọ',     rotate: -4 },
    { id: '02', year: 2012, caption: 'Trường cấp 2, sân chào cờ', rotate:  3 },
    { id: '03', year: 2016, caption: 'Mùa thi cuối cấp',          rotate: -2 },
    { id: '04', year: 2018, caption: 'Ngày đầu nhập học',         rotate:  4 },
    { id: '05', year: 2020, caption: 'Cùng nhóm bạn đại học',     rotate: -3 },
    { id: '06', year: 2021, caption: 'Sa Pa — mây trên đồi',      rotate:  2 },
    { id: '07', year: 2022, caption: 'Mùa dịch, tốt nghiệp online', rotate: -5 },
    { id: '08', year: 2024, caption: 'Hội An — đêm đèn lồng',     rotate:  3 },
    { id: '09', year: 2025, caption: 'Văn phòng mới',             rotate: -2 },
    { id: '10', year: 2026, caption: 'Một sáng cà phê',           rotate:  4 },
  ],

  places: [
    { name: 'Phú Thọ',         region: 'Bắc Bộ',     year: 2000, motif: 'rice',     note: 'Quê hương, nơi bắt đầu.' },
    { name: 'Hà Nội',          region: 'Bắc Bộ',     year: 2018, motif: 'city',     note: 'Thành phố lớn đầu tiên.' },
    { name: 'Sa Pa',           region: 'Tây Bắc',    year: 2021, motif: 'mountain', note: 'Mây dày, ruộng bậc thang.' },
    { name: 'Hạ Long',         region: 'Quảng Ninh', year: 2021, motif: 'wave',     note: 'Vịnh xanh ngọc.' },
    { name: 'Ninh Bình',       region: 'Bắc Bộ',     year: 2022, motif: 'temple',   note: 'Tràng An mùa lúa chín.' },
    { name: 'Hội An',          region: 'Quảng Nam',  year: 2024, motif: 'lantern',  note: 'Phố đèn lồng đêm rằm.' },
    { name: 'Đà Lạt',          region: 'Lâm Đồng',   year: 2025, motif: 'forest',   note: 'Sương sớm và thông xanh.' },
    { name: 'TP.HCM',          region: 'Nam Bộ',     year: 2026, motif: 'cafe',     note: 'Sài Gòn ồn ã, hấp dẫn.' },
  ],

  reflections: {
    quote: {
      vi: 'Chúng ta không nhớ những ngày — chúng ta nhớ những khoảnh khắc.',
      en: 'We do not remember days — we remember moments.',
    },
    attribution: 'Cesare Pavese',
    lessons: [
      {
        num: 'I',
        vi: 'Đi đường dài cần chậm rãi — và thường xuyên nhìn lại.',
        en: 'Long roads need slow steps — and frequent looking back.',
      },
      {
        num: 'II',
        vi: 'Quê hương không bao giờ rời đi, dù mình đã đi rất xa.',
        en: 'Home never leaves, no matter how far we travel.',
      },
      {
        num: 'III',
        vi: 'Những thất bại nhỏ thường là người thầy tốt nhất.',
        en: 'Small failures are often the best teachers.',
      },
      {
        num: 'IV',
        vi: 'Bạn bè cũ là vàng. Bạn bè mới là ánh sáng.',
        en: 'Old friends are gold. New friends are light.',
      },
      {
        num: 'V',
        vi: 'Một cuộc đời không cần phải vĩ đại để xứng đáng được kể lại.',
        en: 'A life need not be great to be worth telling.',
      },
    ],
  },

  colophon: {
    inscription:
      'Quyển atlas này được ghi lại bởi chính người trong cuộc — ' +
      'không vì danh tiếng, mà vì mỗi trang viết là một cách nhớ.',
    setOn: `Đặt bút tại Hà Nội, mùa thu ${NOW.getFullYear()}`,
    folio: `Folio · Vol. I · ${NOW.getFullYear()}`,
  },
};
