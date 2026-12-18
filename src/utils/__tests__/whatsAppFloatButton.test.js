import { shouldShowWhatsAppFloatButton } from '../whatsAppFloatButton';

describe('shouldShowWhatsAppFloatButton', () => {
  it('shows the button on the school platform index', () => {
    expect(shouldShowWhatsAppFloatButton('/')).toBe(true);
    expect(shouldShowWhatsAppFloatButton('/index')).toBe(true);
    expect(shouldShowWhatsAppFloatButton('/es')).toBe(true);
    expect(shouldShowWhatsAppFloatButton('/en')).toBe(true);
    expect(shouldShowWhatsAppFloatButton('/pt/')).toBe(true);
    expect(shouldShowWhatsAppFloatButton('/fr')).toBe(true);
  });

  it('hides the button on every other page', () => {
    expect(shouldShowWhatsAppFloatButton('/auth/login')).toBe(false);
    expect(shouldShowWhatsAppFloatButton('/dashboard/app')).toBe(false);
    expect(shouldShowWhatsAppFloatButton('/es/about-us')).toBe(false);
    expect(shouldShowWhatsAppFloatButton('/el-colorado-2027')).toBe(false);
    expect(shouldShowWhatsAppFloatButton('')).toBe(false);
  });
});
