import en from '../en.json';
import es from '../es.json';
import pt from '../pt.json';

describe('admin menu usuarios label', () => {
  it('shows CRM in Spanish, English, and Portuguese', () => {
    expect(es.menu.usuarios).toBe('CRM');
    expect(en.menu.usuarios).toBe('CRM');
    expect(pt.menu.usuarios).toBe('CRM');
  });
});
