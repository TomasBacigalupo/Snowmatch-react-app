import Iconify from '../../../components/Iconify';

// ----------------------------------------------------------------------

const NAV_ICON_SX = { width: 1, height: 1 };

const navIcon = (icon) => <Iconify icon={icon} sx={NAV_ICON_SX} />;

const NAV_ICONS = {
  blog: navIcon('hugeicons:news'),
  cart: navIcon('hugeicons:shopping-cart-01'),
  chat: navIcon('hugeicons:bubble-chat'),
  mail: navIcon('hugeicons:mail-01'),
  user: navIcon('hugeicons:user'),
  kanban: navIcon('hugeicons:kanban'),
  banking: navIcon('hugeicons:bank'),
  booking: navIcon('hugeicons:calendar-check-01'),
  invoice: navIcon('hugeicons:invoice-01'),
  calendar: navIcon('hugeicons:calendar-03'),
  ecommerce: navIcon('hugeicons:shopping-bag-01'),
  analytics: navIcon('hugeicons:analytics-01'),
  dashboard: navIcon('hugeicons:dashboard-speed-02'),
  match: navIcon('hugeicons:user-search-01'),
  rental: navIcon('hugeicons:ski'),
  school: navIcon('hugeicons:mortarboard-01'),
  videoCoach: navIcon('hugeicons:video-01'),
  discounts: navIcon('hugeicons:discount'),
  protips: navIcon('hugeicons:teacher'),
  contactSupport: navIcon('hugeicons:customer-support'),
  help: navIcon('hugeicons:help-circle'),
  people: navIcon('hugeicons:user-group'),
  reviewTeachers: navIcon('hugeicons:teacher'),
};

export default NAV_ICONS;
