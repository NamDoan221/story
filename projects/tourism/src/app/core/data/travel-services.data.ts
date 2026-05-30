import { TravelService } from '../models/destination.model';

const vendorTrust = {
  score: 82,
  lastUpdated: '2026-05-01',
  source: {
    type: 'vendor' as const,
    label: { vi: 'Nhà cung cấp tự cập nhật', en: 'Vendor-maintained' },
  },
  note: {
    vi: 'Thông tin giá và tình trạng cần được xác nhận trước khi thanh toán.',
    en: 'Prices and availability should be confirmed before payment.',
  },
};

export const TRAVEL_SERVICES: TravelService[] = [
  {
    id: 'svc-da-nang-city-tour',
    destinationId: '6',
    category: 'tour',
    title: { vi: 'City tour Đà Nẵng nửa ngày', en: 'Half-day Da Nang city tour' },
    provider: 'LocalTrip Đà Nẵng',
    priceFrom: 450000,
    rating: 4.7,
    responseTime: { vi: 'Phản hồi trong 30 phút', en: 'Replies within 30 minutes' },
    description: {
      vi: 'Xe riêng, Sơn Trà, Mỹ Khê, cầu Rồng và gợi ý ăn hải sản địa phương.',
      en: 'Private transfer, Son Tra, My Khe, Dragon Bridge and local seafood tips.',
    },
    trust: vendorTrust,
    sponsored: true,
  },
  {
    id: 'svc-hoi-an-lantern',
    destinationId: '2',
    category: 'guide',
    title: { vi: 'Local guide phố cổ Hội An buổi tối', en: 'Evening local guide in Hoi An ancient town' },
    provider: 'Hoi An Walks',
    priceFrom: 350000,
    rating: 4.8,
    responseTime: { vi: 'Phản hồi trong 1 giờ', en: 'Replies within 1 hour' },
    description: {
      vi: 'Đi bộ cùng người địa phương, ăn cao lầu, thả đèn lồng và tránh khung giờ đông.',
      en: 'Walk with a local, try Cao Lau, release lanterns and avoid peak crowds.',
    },
    trust: vendorTrust,
  },
  {
    id: 'svc-sapa-trek',
    destinationId: '3',
    category: 'tour',
    title: { vi: 'Trekking bản làng Sa Pa 2N1Đ', en: 'Sapa village trek 2D1N' },
    provider: 'North Trails',
    priceFrom: 1250000,
    rating: 4.6,
    responseTime: { vi: 'Phản hồi trong ngày', en: 'Same-day replies' },
    description: {
      vi: 'Tuyến trekking vừa sức, homestay bản địa, phù hợp nhóm bạn và cặp đôi.',
      en: 'Moderate trekking route, local homestay, suitable for friends and couples.',
    },
    trust: vendorTrust,
  },
  {
    id: 'svc-phu-quoc-snorkel',
    destinationId: '5',
    category: 'tour',
    title: { vi: 'Lặn ngắm san hô Nam đảo Phú Quốc', en: 'South Phu Quoc snorkelling trip' },
    provider: 'Island Daytrip',
    priceFrom: 690000,
    rating: 4.5,
    responseTime: { vi: 'Phản hồi trong 2 giờ', en: 'Replies within 2 hours' },
    description: {
      vi: 'Ghép đoàn nhỏ, đón khách trung tâm, kèm bữa trưa và thiết bị lặn.',
      en: 'Small-group trip, central pickup, lunch and snorkelling gear included.',
    },
    trust: vendorTrust,
    sponsored: true,
  },
  {
    id: 'svc-dalat-car',
    destinationId: '10',
    category: 'transport',
    title: { vi: 'Xe riêng khám phá ngoại ô Đà Lạt', en: 'Private car for Da Lat countryside' },
    provider: 'Dalat Easy Transfer',
    priceFrom: 900000,
    rating: 4.6,
    responseTime: { vi: 'Phản hồi trong 45 phút', en: 'Replies within 45 minutes' },
    description: {
      vi: 'Linh hoạt lịch trình, phù hợp gia đình hoặc nhóm nhỏ muốn đi nhiều điểm trong ngày.',
      en: 'Flexible itinerary for families or small groups visiting several stops in a day.',
    },
    trust: vendorTrust,
  },
];
