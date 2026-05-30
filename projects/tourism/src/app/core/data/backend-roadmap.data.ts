export interface BackendRoadmapItem {
  phase: string;
  title: { vi: string; en: string };
  storage: string[];
  trigger: { vi: string; en: string };
}

export const BACKEND_ROADMAP: BackendRoadmapItem[] = [
  {
    phase: 'mvp-static',
    title: { vi: 'Static + localStorage', en: 'Static + localStorage' },
    storage: ['destinations.data.ts', 'travel-services.data.ts', 'localStorage reports/plans'],
    trigger: {
      vi: 'Dùng để validate UX recommendation, planner và lead trước khi có vận hành thật.',
      en: 'Use this to validate recommendation, planner and lead UX before real operations.',
    },
  },
  {
    phase: 'supabase',
    title: { vi: 'Supabase/Firebase MVP', en: 'Supabase/Firebase MVP' },
    storage: ['destinations', 'services', 'user_reports', 'leads', 'saved_plans'],
    trigger: {
      vi: 'Chuyển khi cần lưu lead thật, duyệt report và cho vendor cập nhật thông tin.',
      en: 'Move here when real leads, report moderation and vendor updates are needed.',
    },
  },
  {
    phase: 'cms-api',
    title: { vi: 'CMS/API riêng', en: 'Dedicated CMS/API' },
    storage: ['content workflow', 'vendor dashboard', 'confidence scoring', 'booking events'],
    trigger: {
      vi: 'Chuyển khi có đội vận hành, nhiều nguồn dữ liệu và cần báo cáo doanh thu.',
      en: 'Move here when operations, multiple data sources and revenue reporting matter.',
    },
  },
];
