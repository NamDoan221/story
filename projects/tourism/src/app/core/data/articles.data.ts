import { Article } from '../models/article.model';

export const ARTICLES: Article[] = [
  {
    id: '1', slug: 'top-10-mon-an-pho-ha-noi',
    title: {
      vi: 'Top 10 món ăn đường phố Hà Nội không thể bỏ qua',
      en: 'Top 10 Hanoi Street Foods You Cannot Miss',
    },
    excerpt: {
      vi: 'Từ bát phở nóng hổi buổi sáng đến cốc bia hơi chiều tà — hành trình ẩm thực đường phố Hà Nội đích thực.',
      en: 'From a steaming bowl of pho at dawn to a cold bia hoi at dusk — an authentic Hanoi street food journey.',
    },
    content: {
      vi: `<p>Hà Nội không chỉ là thủ đô lịch sử của Việt Nam mà còn là thiên đường ẩm thực đường phố với hàng trăm món ngon được truyền từ đời này sang đời khác.</p>
<h2>1. Phở Hà Nội</h2>
<p>Phở Hà Nội có hương vị riêng biệt so với phở Nam — nước dùng trong và thanh, nhiều thịt bò tái, ít rau thơm. Quán phở ngon nhất tập trung ở phố Bát Đàn, Lý Quốc Sư và Hàng Than. Thời điểm lý tưởng nhất để thưởng thức là lúc 6-7 giờ sáng.</p>
<h2>2. Bún Chả</h2>
<p>Bún chả là món ăn đặc trưng Hà Nội với thịt nướng thơm lừng ăn kèm bún trắng, nước chấm chua ngọt và đĩa rau sống. Phố Hàng Mành và khu vực quanh hồ Hoàn Kiếm là nơi tập trung nhiều hàng bún chả ngon.</p>
<h2>3. Chả Cá Lã Vọng</h2>
<p>Món đặc sản Hà Nội nổi tiếng toàn cầu — cá lăng chiên với nghệ và thì là, ăn kèm bún, đậu phộng và mắm tôm. Phố Chả Cá (phố Hàng Sơn) là địa chỉ truyền thống nhất.</p>
<h2>4. Cà Phê Trứng</h2>
<p>Sáng tạo độc đáo của Hà Nội — lòng đỏ trứng đánh bông với sữa đặc tạo nên lớp kem béo ngậy phủ lên cà phê đen. Cà phê Giảng và Cà phê Đinh là hai địa chỉ nổi tiếng nhất.</p>`,
      en: `<p>Hanoi is not only Vietnam's historic capital but also a street food paradise, with hundreds of dishes passed down through generations.</p>
<h2>1. Hanoi Pho</h2>
<p>Hanoi pho has a distinct character from its southern counterpart — a clear, delicate broth, generous rare beef slices and fewer herbs. The best pho spots cluster on Bat Dan, Ly Quoc Su and Hang Than Streets. The ideal time to enjoy it is between 6-7am.</p>
<h2>2. Bun Cha</h2>
<p>Bun cha is quintessentially Hanoian — fragrant grilled pork served with white rice noodles, a sweet-sour dipping sauce and a plate of fresh herbs. Hang Manh Street and areas around Hoan Kiem Lake have the best stalls.</p>`,
    },
    category: 'food', author: 'Nguyễn Minh Tú',
    publishedAt: '2026-03-15',
    coverImage: 'https://picsum.photos/seed/hanoifood/800/500',
    readTime: 8, featured: true,
    tags: ['ẩm thực', 'Hà Nội', 'phở', 'đường phố'],
    relatedDestinations: ['hanoi'],
  },
  {
    id: '2', slug: 'lich-trinh-5-ngay-hoi-an-da-nang',
    title: {
      vi: 'Lịch trình 5 ngày khám phá Đà Nẵng - Hội An hoàn hảo',
      en: '5-Day Perfect Itinerary for Da Nang and Hoi An',
    },
    excerpt: {
      vi: 'Hành trình trọn vẹn từ cầu Vàng huyền ảo đến phố cổ đèn lồng lung linh, không bỏ sót điểm nào.',
      en: 'A complete journey from the mystical Golden Bridge to the lantern-lit ancient town, missing nothing.',
    },
    content: {
      vi: `<p>Đà Nẵng - Hội An là cặp đôi hoàn hảo của du lịch miền Trung. Hai thành phố cách nhau chỉ 30km nhưng mang hai sắc thái hoàn toàn khác biệt — một hiện đại sôi động, một cổ kính trầm mặc.</p>
<h2>Ngày 1: Đến Đà Nẵng — Cầu Rồng & Biển Mỹ Khê</h2>
<p>Sáng: Bay đến sân bay Đà Nẵng, nhận phòng khách sạn. Buổi chiều: tắm biển Mỹ Khê. Tối: đến cầu Rồng lúc 21h xem phun lửa cuối tuần, ăn hải sản tại chợ Hàn.</p>
<h2>Ngày 2: Bà Nà Hills & Cầu Vàng</h2>
<p>Cả ngày tham quan Bà Nà Hills — khu nghỉ dưỡng 5 sao trên đỉnh núi 1.487m. Cáp treo dài nhất thế giới, Fantasy Park và đặc biệt là cầu Vàng nổi tiếng với hai bàn tay khổng lồ đỡ cầu.</p>`,
      en: `<p>Da Nang - Hoi An is the perfect pair for central Vietnam travel. The two cities are just 30km apart but offer completely contrasting moods — one modern and vibrant, the other ancient and contemplative.</p>
<h2>Day 1: Arrive Da Nang — Dragon Bridge & My Khe Beach</h2>
<p>Morning: Fly into Da Nang Airport and check in. Afternoon: swim at My Khe Beach. Evening: head to Dragon Bridge at 9pm to see it breathe fire on weekends, then seafood dinner at Han Market.</p>`,
    },
    category: 'itinerary', author: 'Trần Thị Lan',
    publishedAt: '2026-03-20',
    coverImage: 'https://picsum.photos/seed/danangitinerary/800/500',
    readTime: 12, featured: true,
    tags: ['lịch trình', 'Đà Nẵng', 'Hội An', 'Bà Nà Hills'],
    relatedDestinations: ['da-nang', 'hoi-an'],
  },
  {
    id: '3', slug: 'meo-du-lich-viet-nam-tiet-kiem',
    title: {
      vi: '15 mẹo du lịch Việt Nam tiết kiệm cho người mới',
      en: '15 Budget Travel Tips for Vietnam First-Timers',
    },
    excerpt: {
      vi: 'Khám phá Việt Nam với ngân sách 500k/ngày — hoàn toàn khả thi nếu bạn biết những bí quyết này.',
      en: 'Exploring Vietnam on 500k VND per day is entirely possible if you know these insider tips.',
    },
    content: {
      vi: `<p>Việt Nam được mệnh danh là một trong những điểm đến du lịch tiết kiệm nhất châu Á. Với những mẹo dưới đây, bạn có thể khám phá đất nước hình chữ S tuyệt vời này mà không lo lắng về chi phí.</p>
<h2>1. Di chuyển bằng xe máy thuê</h2>
<p>Giá thuê xe máy từ 100.000-150.000đ/ngày. Đây là cách di chuyển linh hoạt và tiết kiệm nhất, đặc biệt phù hợp cho các cung đường đèo miền Trung và Tây Bắc.</p>
<h2>2. Ăn tại quán cơm bình dân</h2>
<p>Một đĩa cơm với đầy đủ thức ăn chỉ từ 25.000-40.000đ. Tránh các nhà hàng ở khu phố Tây, thay vào đó hỏi người địa phương quán ăn ngon rẻ.</p>`,
      en: `<p>Vietnam is renowned as one of Asia's most budget-friendly destinations. With the tips below, you can explore this beautiful S-shaped country without worrying about costs.</p>
<h2>1. Get Around by Rented Motorbike</h2>
<p>Motorbike rental costs 100,000-150,000 VND per day. This is the most flexible and economical way to travel, especially ideal for the mountain passes of central and northwest Vietnam.</p>`,
    },
    category: 'tips', author: 'Lê Văn Hùng',
    publishedAt: '2026-04-01',
    coverImage: 'https://picsum.photos/seed/budgettravel/800/500',
    readTime: 10, featured: false,
    tags: ['tiết kiệm', 'mẹo', 'backpacker', 'ngân sách'],
    relatedDestinations: [],
  },
  {
    id: '4', slug: 'van-hoa-tet-viet-nam',
    title: {
      vi: 'Tết Nguyên Đán Việt Nam — Lễ hội lớn nhất trong năm',
      en: 'Tet in Vietnam — The Biggest Festival of the Year',
    },
    excerpt: {
      vi: 'Tìm hiểu về Tết Nguyên Đán — kỳ nghỉ thiêng liêng nhất của người Việt với phong tục, ẩm thực và hoa đặc trưng.',
      en: 'Learn about Tet — the most sacred Vietnamese holiday, with its unique customs, foods and iconic flowers.',
    },
    content: {
      vi: `<p>Tết Nguyên Đán — hay gọi tắt là Tết — là lễ hội quan trọng nhất trong văn hóa Việt Nam, thường rơi vào cuối tháng 1 hoặc đầu tháng 2 dương lịch.</p>
<h2>Ý nghĩa của Tết</h2>
<p>Tết không chỉ là năm mới mà còn là dịp để gia đình đoàn tụ, thể hiện lòng hiếu kính với tổ tiên và cầu mong những điều tốt đẹp cho năm mới. Người Việt tin rằng những gì xảy ra trong những ngày đầu năm sẽ ảnh hưởng đến cả năm.</p>`,
      en: `<p>Tet Nguyen Dan — commonly called Tet — is Vietnam's most important festival, usually falling in late January or early February.</p>
<h2>The Meaning of Tet</h2>
<p>Tet is not just a new year but an occasion for family reunions, honouring ancestors and praying for blessings in the coming year. Vietnamese people believe that what happens in the first days of the year influences the entire year ahead.</p>`,
    },
    category: 'culture', author: 'Phạm Thị Mai',
    publishedAt: '2026-01-10',
    coverImage: 'https://picsum.photos/seed/tet/800/500',
    readTime: 9, featured: false,
    tags: ['Tết', 'văn hóa', 'lễ hội', 'phong tục'],
    relatedDestinations: ['hanoi', 'ho-chi-minh-city'],
  },
  {
    id: '5', slug: 'kham-pha-son-doong',
    title: {
      vi: 'Trải nghiệm khám phá Sơn Đoòng — hang động lớn nhất thế giới',
      en: 'Exploring Son Doong — The World\'s Largest Cave',
    },
    excerpt: {
      vi: 'Hành trình 6 ngày vào lòng núi khám phá kỳ quan thiên nhiên vĩ đại nhất hành tinh tại Phong Nha – Kẻ Bàng (tỉnh Quảng Trị sau sắp xếp hành chính 2025).',
      en: 'A 6-day expedition to explore the planet’s greatest natural wonder in Phong Nha–Ke Bang (Quang Tri province under the 2025 administrative merger).',
    },
    content: {
      vi: `<p>Sơn Đoòng — tên dịch nghĩa là "hang núi sông" — được phát hiện bởi người dân địa phương năm 1990 và được thế giới biết đến từ năm 2009. Với chiều dài 9km, rộng 150m và cao 200m, đây là hang động tự nhiên lớn nhất thế giới tính theo thể tích.</p>
<h2>Ai có thể khám phá Sơn Đoòng?</h2>
<p>Chỉ có duy nhất một công ty được cấp phép dẫn khách vào Sơn Đoòng — Oxalis Adventure. Tour kéo dài 6 ngày 5 đêm với giá khoảng 3.000 USD/người. Số lượng giới hạn 220 lượt khách/năm nên cần đặt trước rất sớm.</p>`,
      en: `<p>Son Doong — meaning "mountain river cave" — was discovered by a local man in 1990 and became known to the world in 2009. At 9km long, 150m wide and 200m high, it is the world's largest natural cave by volume.</p>
<h2>Who Can Explore Son Doong?</h2>
<p>Only one licensed company leads tourists into Son Doong — Oxalis Adventure. The tour lasts 6 days and 5 nights, costing approximately USD 3,000 per person. With only 220 visitor slots per year, advance booking is essential.</p>`,
    },
    category: 'itinerary', author: 'Nguyễn Văn Khoa',
    publishedAt: '2026-02-28',
    coverImage: 'https://picsum.photos/seed/sondoong/800/500',
    readTime: 15, featured: true,
    tags: ['Sơn Đoòng', 'hang động', 'Quảng Trị', 'khám phá', 'UNESCO'],
    relatedDestinations: ['phong-nha'],
  },
  {
    id: '6', slug: 'am-thuc-hue-cung-dinh',
    title: {
      vi: 'Ẩm thực cung đình Huế — Di sản văn hóa trên mâm cơm',
      en: 'Hue Royal Cuisine — Cultural Heritage on the Dining Table',
    },
    excerpt: {
      vi: 'Khám phá tinh hoa ẩm thực cung đình Nguyễn với hàng trăm món ăn tinh tế được gìn giữ qua nhiều thế kỷ.',
      en: 'Discover the pinnacle of Nguyen Dynasty royal cuisine with hundreds of refined dishes preserved through centuries.',
    },
    content: {
      vi: `<p>Ẩm thực Huế được coi là đỉnh cao của nghệ thuật nấu ăn Việt Nam, với sự giao thoa giữa ẩm thực dân gian và cung đình từ thời nhà Nguyễn.</p>
<h2>Bún Bò Huế</h2>
<p>Khác với bún bò miền Nam, Bún Bò Huế có nước dùng đỏ tươi từ màu dầu sate, vị đậm đà của mắm ruốc và những lát bò thái mỏng kèm giò heo. Đây là món ăn sáng phổ biến nhất Huế.</p>`,
      en: `<p>Hue cuisine is considered the pinnacle of Vietnamese culinary art, blending folk and royal cooking traditions from the Nguyen Dynasty era.</p>
<h2>Bun Bo Hue</h2>
<p>Unlike its southern counterpart, Hue-style bun bo features a vibrant red broth from sate oil, the deep flavour of shrimp paste, and thinly sliced beef with pork knuckle. This is Hue's most popular breakfast dish.</p>`,
    },
    category: 'food', author: 'Võ Thị Hương',
    publishedAt: '2026-04-10',
    coverImage: 'https://picsum.photos/seed/huefood/800/500',
    readTime: 7, featured: false,
    tags: ['ẩm thực', 'Huế', 'cung đình', 'bún bò', 'văn hóa'],
    relatedDestinations: ['hue'],
  },
];
