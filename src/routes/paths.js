// ----------------------------------------------------------------------

function path(root, sublink) {
  return `${root}${sublink}`;
}

const ROOTS_AUTH = '/auth';
const ROOTS_DASHBOARD = '/dashboard';
const ROOTS_FIND_A_PRO = '/match' ;
const ROOTS_RENTAL = '/rental';
const ROOTS_PRO_TIPS = '/protips';
const ROOTS_CHAT = '/chat';
// ----------------------------------------------------------------------

export const PATH_AUTH = {
  root: ROOTS_AUTH,
  login: path(ROOTS_AUTH, '/login'),
  register: path(ROOTS_AUTH, '/register'),
  teacherDetails: path(ROOTS_AUTH, '/teacher-details'),
  guestDetails: path(ROOTS_AUTH, '/guest-details'),
  registerStudent: path(ROOTS_AUTH, '/guest-register'),
  loginUnprotected: path(ROOTS_AUTH, '/login-unprotected'),
  registerUnprotected: path(ROOTS_AUTH, '/register-unprotected'),
  verify: path(ROOTS_AUTH, '/verify'),
  resetPassword: path(ROOTS_AUTH, '/reset-password'),
};

export const PATH_GUEST = {
  root: ROOTS_FIND_A_PRO,
  school: path(ROOTS_FIND_A_PRO, `/school`),
  independent: path(ROOTS_FIND_A_PRO, `/independent`),
  snowMatchX: path(ROOTS_FIND_A_PRO, `/product/143`),
  intermedios: path(ROOTS_FIND_A_PRO, `/product/144`),
  principiantes: path(ROOTS_FIND_A_PRO, `/product/145`),
  clinic: path(ROOTS_FIND_A_PRO, `/product/146`),
  family: path(ROOTS_FIND_A_PRO, `/product/147`),
  children: path(ROOTS_FIND_A_PRO, `/product/148`),
  freeRide: path(ROOTS_FIND_A_PRO, `/product/149`),
  grupales: path(ROOTS_FIND_A_PRO, `/product/154`),
  palos: path(ROOTS_FIND_A_PRO, `/product/155`),
  viewTeacher: (id) => path(ROOTS_FIND_A_PRO, `/teacher/${id}`),
  viewProduct: (id) => path(ROOTS_FIND_A_PRO, `/product/${id}`),
  viewTeacherProducts: (id, productId) => path(ROOTS_FIND_A_PRO, `/teacher/${id}/products/${productId}`),
  schools: path(ROOTS_FIND_A_PRO, `/schools`),
  viewSchool: (id) => path(ROOTS_FIND_A_PRO, `/schools/${id}`),
  viewSchoolProducts: (id, productId) => path(ROOTS_FIND_A_PRO, `/school/${id}/products/${productId}`),
  rental: ROOTS_RENTAL,
  rentalLocation: (location) => path(ROOTS_RENTAL, `/${location}`),
  rentalProduct: (location, productSlug) => path(ROOTS_RENTAL, `/${location}/${productSlug}`),
  rentalCheckout: path(ROOTS_RENTAL, `/checkout`),
  calculate: path(ROOTS_RENTAL, `/calculate`),
  chat:  path(ROOTS_FIND_A_PRO, ROOTS_CHAT),
  chatView: (name) => path(ROOTS_FIND_A_PRO, `/chat/${name}`),
  checkout: (id) => path(ROOTS_FIND_A_PRO, `/teacher/${id}/hire`),
  protips: ROOTS_PRO_TIPS,
  videoCoach: path(ROOTS_FIND_A_PRO, `/videoCoach`),
  training: path(ROOTS_FIND_A_PRO, `/videoCoach/training`),
};

export const PATH_PAGE = {
  /** Localized marketing home (SEO lesson landing). */
  marketingHome: (lng) => `/${lng}`,
  /** Previous default home (search / hero landing). */
  appHome: (lng) => `/${lng}/ai`,
  viewTeacher: (lng, id) => `/${lng}/profile/${id}`,
  viewResort: (lng, resort) => path(`${lng}/${resort}`),
  comingSoon: '/coming-soon',
  maintenance: '/maintenance',
  emailVerification: '/wait-verification',
  pricing: '/pricing',
  payment: '/payment',
  about: '/about-us',
  contact: '/contact-us',
  faqs: '/faqs',
  page404: '/404',
  page500: '/500',
  accessDenied: '/access-denied',
  components: '/components',
  enterprise: '/enterprise',
  travelAgency: '/agencias',
};

// Rutas con prefijo de idioma para agencias de viajes
export const PATH_TRAVEL_AGENCY = {
  es: '/es/agencias',
  en: '/en/travel-agency',
  pt: '/pt/agencias',
  fr: '/fr/agencias',
};

export const PATH_DASHBOARD = {
  root: ROOTS_DASHBOARD,
  general: {
    app: path(ROOTS_DASHBOARD, '/app'),
    ecommerce: path(ROOTS_DASHBOARD, '/ecommerce'),
    discounts: path(ROOTS_DASHBOARD,'/discounts'),
    analytics: path(ROOTS_DASHBOARD, '/analytics'),
    banking: path(ROOTS_DASHBOARD, '/banking'),
    booking: path(ROOTS_DASHBOARD, '/booking'),
    videoCoach: path(ROOTS_DASHBOARD, '/videoCoach'),
    videoCoachRate: path(ROOTS_DASHBOARD, '/videoCoach/unrated'),
  },
  mail: {
    root: path(ROOTS_DASHBOARD, '/mail'),
    all: path(ROOTS_DASHBOARD, '/mail/all'),
  },
  chat: {
    root: path(ROOTS_DASHBOARD, '/chat'),
    new: path(ROOTS_DASHBOARD, '/chat/new'),
    view: (name) => {console.log('name', name); return path(ROOTS_DASHBOARD, `/chat/${name}`)},
  },
  calendar: path(ROOTS_DASHBOARD, '/calendar'),
  kanban: path(ROOTS_DASHBOARD, '/kanban'),
  products: path(ROOTS_DASHBOARD, '/products'),
  user: {
    root: path(ROOTS_DASHBOARD, '/user'),
    root: path(ROOTS_DASHBOARD, '/prices'),
    school: path(ROOTS_DASHBOARD, '/user/school'),
    new: path(ROOTS_DASHBOARD, '/user/new'),
    list: path(ROOTS_DASHBOARD, '/user/list'),
    cards: path(ROOTS_DASHBOARD, '/user/cards'),
    profile: path(ROOTS_DASHBOARD, '/user/profile'),
    account: path(ROOTS_DASHBOARD, '/user/account'),
    edit: (id) => path(ROOTS_DASHBOARD, `/user/${id}/edit`),
    reviews: path(ROOTS_DASHBOARD, `/user/reviews`),
    lessons: path(ROOTS_DASHBOARD, `/user/lessons`),
    demoEdit: path(ROOTS_DASHBOARD, `/user/reece-chung/edit`),
  },
  school:{
    root: path(ROOTS_DASHBOARD, '/school'),
    list: path(ROOTS_DASHBOARD, '/school/list'),
    new: path(ROOTS_DASHBOARD, '/school/new'),
    edit: (name) => path(ROOTS_DASHBOARD, `/school/${name}/edit`),
    pending: path(ROOTS_DASHBOARD, '/school/pending'),
    teachers: path(ROOTS_DASHBOARD, '/school/teachers'),
    edit: (id) => path(ROOTS_DASHBOARD, `/school/${id}/edit`),
  },
  eCommerce: {
    root: path(ROOTS_DASHBOARD, '/e-commerce'),
    shop: path(ROOTS_DASHBOARD, '/e-commerce/shop'),
    clinics: path(ROOTS_DASHBOARD, '/e-commerce/clinics'),
    shopInd: path(ROOTS_DASHBOARD, '/e-commerce/shop/independent'),
    shopSchool: path(ROOTS_DASHBOARD, '/e-commerce/shop/school'),
    schools: path(ROOTS_DASHBOARD, '/e-commerce/shop/schools'),
    viewSchool: (id) => path(ROOTS_DASHBOARD, `/e-commerce/school/${id}`),
    list: path(ROOTS_DASHBOARD, '/e-commerce/list'),
    checkout: path(ROOTS_DASHBOARD, '/e-commerce/checkout'),
    newProduct: path(ROOTS_DASHBOARD, '/e-commerce/product/new'),
    PrivateProductFull: path(ROOTS_DASHBOARD, '/e-commerce/private-full'),
    PrivateProductHalf: path(ROOTS_DASHBOARD, '/e-commerce/private-half'),
    viewTeacher: (lng, id) => path(`${lng}/profile/${id}`),
    viewProduct: (id) => path(ROOTS_DASHBOARD, `/e-commerce/product/${id}`),
    viewProducts: path(ROOTS_DASHBOARD, `/e-commerce/product/`),
    editProduct: (id) => path(ROOTS_DASHBOARD, `/e-commerce/product/${id}/edit`),
    demoEdit: path(ROOTS_DASHBOARD, '/e-commerce/product/nike-blazer-low-77-vintage/edit'),
    demoView: path(ROOTS_DASHBOARD, '/e-commerce/product/nike-air-force-1-ndestrukt'),
    matchIndependant: '/match/independent?resort=Cerro Catedral',
    viewSchoolProduct: (id) => path(ROOTS_DASHBOARD, `/e-commerce/dashboard/product/${id}`),
  },
  invoice: {
    root: path(ROOTS_DASHBOARD, '/invoice'),
    list: path(ROOTS_DASHBOARD, '/invoice/list'),
    new: path(ROOTS_DASHBOARD, '/invoice/new'),
    view: (id) => path(ROOTS_DASHBOARD, `/invoice/${id}`),
    edit: (id) => path(ROOTS_DASHBOARD, `/invoice/${id}/edit`),
    demoEdit: path(ROOTS_DASHBOARD, '/invoice/e99f09a7-dd88-49d5-b1c8-1daf80c2d7b1/edit'),
    demoView: path(ROOTS_DASHBOARD, '/invoice/e99f09a7-dd88-49d5-b1c8-1daf80c2d7b5'),
  },
  blog: {
    root: path(ROOTS_DASHBOARD, '/noticias'),
    posts: path(ROOTS_DASHBOARD, '/blog/posts'),
    new: path(ROOTS_DASHBOARD, '/blog/new'),
    view: (id) => `/noticias/${id}`,
    demoView: path(ROOTS_DASHBOARD, '/blog/post/apply-these-7-secret-techniques-to-improve-event'),
  },
  admin: {
    root: path(ROOTS_DASHBOARD, '/admin'),
    today: path(ROOTS_DASHBOARD, '/admin/today'),
    dashboard: path(ROOTS_DASHBOARD, '/admin/dashboard'),
    review: path(ROOTS_DASHBOARD, '/admin/review'),
    reviewClients: path(ROOTS_DASHBOARD, '/admin/clients'),
    bookings: path(ROOTS_DASHBOARD, '/admin/bookings'),
    bookingNew: path(ROOTS_DASHBOARD, '/admin/bookings/new'),
    bookingsEquipos: path(ROOTS_DASHBOARD, '/admin/bookings/equipos'),
    bookingsEquiposDetail: (id) => path(ROOTS_DASHBOARD, `/admin/bookings/equipos/${id}`),
    bookingsReviews: path(ROOTS_DASHBOARD, '/admin/bookings/reviews'),
    financial: path(ROOTS_DASHBOARD, '/admin/financial'),
    financialDetail: (category) => path(ROOTS_DASHBOARD, `/admin/financial/${category}`),
    payouts: path(ROOTS_DASHBOARD, '/admin/payouts'),
    payoutTeacher: (teacherId) => path(ROOTS_DASHBOARD, `/admin/payouts/${teacherId}`),
    teacherPayRates: path(ROOTS_DASHBOARD, '/admin/teacher-pay-rates'),
    rental: path(ROOTS_DASHBOARD, '/admin/rental'),
    rentalProviders: path(ROOTS_DASHBOARD, '/admin/rental-providers'),
    agencies: path(ROOTS_DASHBOARD, '/admin/agencies'),
    agency: (id) => path(ROOTS_DASHBOARD, `/admin/agencies/${id}`),
    groupLessonResorts: path(ROOTS_DASHBOARD, '/admin/group-lesson-resorts'),
    groupLessonResortNew: path(ROOTS_DASHBOARD, '/admin/group-lesson-resorts/new'),
    groupLessonResort: (id) => path(ROOTS_DASHBOARD, `/admin/group-lesson-resorts/${id}`),
    resortCertificates: path(ROOTS_DASHBOARD, '/admin/resort-certificates'),
    clinics: path(ROOTS_DASHBOARD, '/admin/clinics'),
    clinicDetail: (id) => path(ROOTS_DASHBOARD, `/admin/clinics/${id}`),
    clinicInterests: path(ROOTS_DASHBOARD, '/admin/clinic-interests'),
    broadcastLesson: path(ROOTS_DASHBOARD, '/admin/broadcast'),
    userChats: path(ROOTS_DASHBOARD, '/admin/user-chats'),
    resortAdmins: path(ROOTS_DASHBOARD, '/admin/resort-admins'),
    agencyAdmins: path(ROOTS_DASHBOARD, '/admin/agency-admins'),
    rentalAdmins: path(ROOTS_DASHBOARD, '/admin/rental-admins'),
    userChatsView: (conversationId) => path(ROOTS_DASHBOARD, `/admin/user-chats/${conversationId}`),
    confirm: (id) => path(ROOTS_DASHBOARD, `/admin/${id}/confirm`),
    events: (id) => path(ROOTS_DASHBOARD, `/admin/${id}/events`),
    userCalendars: path(ROOTS_DASHBOARD, '/admin/user-calendars'),
    schoolMemberLessons: path(ROOTS_DASHBOARD, '/admin/school-member-lessons'),
    schoolMembers: path(ROOTS_DASHBOARD, '/admin/school-members'),
    pricing: path(ROOTS_DASHBOARD, '/admin/pricing'),
  },
  rentalShop: {
    root: path(ROOTS_DASHBOARD, '/rental'),
    counter: path(ROOTS_DASHBOARD, '/rental/mostrador'),
    rentals: path(ROOTS_DASHBOARD, '/rental/alquileres'),
    stock: path(ROOTS_DASHBOARD, '/rental/stock'),
    prices: path(ROOTS_DASHBOARD, '/rental/precios'),
    discounts: path(ROOTS_DASHBOARD, '/rental/descuentos'),
    settings: path(ROOTS_DASHBOARD, '/rental/ajustes'),
  },
};

export const PATH_DOCS = 'https://docs-minimals.vercel.app/introduction';

export const PATH_EL_COLORADO_DECK = '/el-colorado-2027';
