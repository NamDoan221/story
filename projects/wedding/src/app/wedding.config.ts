/**
 * Single source of truth for couple data. Replace values to personalise the
 * invitation without hunting through components.
 */
export interface WeddingConfig {
  bride: { name: string; family: string };
  groom: { name: string; family: string };
  date: string;        // ISO date for the wedding ceremony
  hashtag: string;     // social hashtag
  story: StoryStep[];
  events: EventItem[];
  gift: GiftAccount[];
}

export interface StoryStep {
  year: string;
  title: { vi: string; en: string };
  body: { vi: string; en: string };
}

export interface EventItem {
  kind: 'ceremony' | 'reception';
  titleVi: string;
  titleEn: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  address: string;
  mapsUrl: string;
  dressCode?: string;
}

export interface GiftAccount {
  bank: string;
  name: string;
  number: string;
  /** Optional VietQR / bank QR image path, e.g. 'assets/qr/qr-01.jpg'.
   *  Leave undefined to fall back to the index-derived default. */
  qrSrc?: string;
}

export const WEDDING: WeddingConfig = {
  bride: { name: 'Kim Oanh', family: '' },
  groom: { name: 'Doãn Nam', family: '' },
  date: '2026-12-14T17:00:00+07:00',
  hashtag: '#KimOanhDoanNamWedding',

  story: [
    {
      year: '2019',
      title: { vi: 'Lần đầu gặp gỡ', en: 'The first meeting' },
      body: {
        vi: 'Một buổi chiều mưa, hai chúng tôi tình cờ ngồi cùng một quán cà phê — không hẹn mà gặp.',
        en: 'A rainy afternoon, two strangers in the same little café — meeting by chance.',
      },
    },
    {
      year: '2020',
      title: { vi: 'Hành trình cùng nhau', en: 'Walking together' },
      body: {
        vi: 'Cùng đi qua những cánh đồng Phú Thọ, lên những đồi chè Tuyên Quang — ngày tháng dần thành kỉ niệm.',
        en: 'Across the fields of Phú Thọ, up the tea hills of Tuyên Quang — days became memories.',
      },
    },
    {
      year: '2024',
      title: { vi: 'Lời hứa hẹn', en: 'The promise' },
      body: {
        vi: 'Dưới ánh trăng đêm rằm, anh quỳ xuống và hỏi: "Em có muốn cùng anh đi tiếp không?"',
        en: 'Beneath the full moon, he knelt and asked: "Will you walk on with me?"',
      },
    },
    {
      year: '2026',
      title: { vi: 'Ngày hôm nay', en: 'Today' },
      body: {
        vi: 'Chúng tôi xin được mời bạn cùng chung vui — ngày trọng đại của hai gia đình.',
        en: 'We would be honoured by your presence on this most cherished day.',
      },
    },
  ],

  events: [
    {
      kind: 'ceremony',
      titleVi: 'Lễ Vu Quy',
      titleEn: 'Tea Ceremony',
      dateLabel: 'Chủ Nhật · 14.12.2026',
      timeLabel: '09:00 sáng',
      venue: 'Tư gia nhà gái',
      address: 'Yên Sơn, Tuyên Quang',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Y%C3%AAn+S%C6%A1n%2C+Tuy%C3%AAn+Quang',
      dressCode: 'Áo dài truyền thống',
    },
    {
      kind: 'reception',
      titleVi: 'Tiệc Cưới',
      titleEn: 'Reception',
      dateLabel: 'Chủ Nhật · 14.12.2026',
      timeLabel: '17:00 chiều',
      venue: 'Tư gia nhà trai',
      address: 'Nguyệt Đức, Phú Thọ',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Nguy%E1%BB%87t+%C4%90%E1%BB%A9c%2C+Ph%C3%BA+Th%E1%BB%8D',
      dressCode: 'Trang phục dạ tiệc · Cocktail attire',
    },
  ],

  gift: [
    { bank: 'Vietcombank', name: 'KIM OANH',  number: '0123 456 789', qrSrc: 'assets/qr/qr-01.jpg' },
    { bank: 'Techcombank', name: 'DOAN NAM',           number: '9876 543 210', qrSrc: 'assets/qr/qr-02.jpg' },
  ],
};
