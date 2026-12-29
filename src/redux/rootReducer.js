import { combineReducers } from 'redux';
import { persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
// slices
import mailReducer from './slices/mail';
import chatReducer from './slices/chat';
import productReducer from './slices/product';
import calendarReducer from './slices/calendar';
import kanbanReducer from './slices/kanban';
import teacherReducer from './slices/teachers';
import notificationReducer from './slices/notifications';
import adminReducer from './slices/admin'
import clientReducer from './slices/clients';
import contactReducer from './slices/contact';
import discountReducer from './slices/discount';
import businessReducer from './slices/business';
import rateReducer from './slices/rates';
import configReducer from './slices/config';
import bookingReducer from './slices/bookings';
import videoReducer from './slices/video';
import video from './slices/video';
import rentalReducer from './slices/rental';
import groupLessonResortConfigReducer from './slices/groupLessonResortConfig';
import clinicsReducer from './slices/clinics';
import resortCertificatesReducer from './slices/resortCertificates';
import teacherPayRatesReducer from './slices/teacherPayRates';
import schoolLessonPricesReducer from './slices/schoolLessonPrices';
import agencyReducer from './slices/agency';


// ----------------------------------------------------------------------

const rootPersistConfig = {
  key: 'root',
  storage,
  keyPrefix: 'redux-',
  whitelist: [],
};

const productPersistConfig = {
  key: 'product',
  storage,
  keyPrefix: 'redux-',
  whitelist: ['sortBy', 'checkout'],
};

const rootReducer = combineReducers({
  mail: mailReducer,
  chat: chatReducer,
  calendar: calendarReducer,
  kanban: kanbanReducer,
  product: persistReducer(productPersistConfig, productReducer),
  teachers: teacherReducer,
  notifications: notificationReducer,
  admin: adminReducer,
  clients: clientReducer,
  contact: contactReducer,
  discounts: discountReducer,
  business: businessReducer,
  rates: rateReducer,
  config: configReducer,
  bookings: bookingReducer,
  video: videoReducer,
  rental: rentalReducer,
  groupLessonResortConfig: groupLessonResortConfigReducer,
  clinics: clinicsReducer,
  resortCertificates: resortCertificatesReducer,
  teacherPayRates: teacherPayRatesReducer,
  schoolLessonPrices: schoolLessonPricesReducer,
  agency: agencyReducer,
});

export { rootPersistConfig, rootReducer };