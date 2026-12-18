import { isSchoolPlatformLandingPath } from '../sections/school-platform/constants';

/** Public school-platform index is the only page that should show the WhatsApp FAB. */
export function shouldShowWhatsAppFloatButton(pathname = '') {
  return isSchoolPlatformLandingPath(pathname);
}
