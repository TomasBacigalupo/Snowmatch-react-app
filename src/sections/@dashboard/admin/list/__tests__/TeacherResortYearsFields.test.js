import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TeacherResortYearsFields from '../TeacherResortYearsFields';

global.IS_REACT_ACT_ENVIRONMENT = true;

const t = (key, options = {}) => {
  const dict = {
    'adminReview.drawer.resortYearsEmpty': 'Asigná un centro para cargar los años.',
    'adminReview.drawer.resortYearsField': 'Años en {{resort}}',
    'adminReview.drawer.resortYearsView': '{{resort}}: {{years}} años',
    'adminReview.drawer.resortYearsAdd': 'Otro centro',
    'adminReview.drawer.resortYearsAddButton': 'Agregar años',
    'adminBookingResorts.CERRO_CATEDRAL': 'Cerro Catedral',
    'adminBookingResorts.ZERMATT': 'Zermatt',
  };
  const template = dict[key] || key;
  return template.replace(/\{\{(\w+)\}\}/g, (_, name) => options[name] ?? '');
};

const theme = createTheme();

function renderFields(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <TeacherResortYearsFields t={t} {...props} />
      </ThemeProvider>
    );
  });
  return {
    container,
    cleanup: () => {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

describe('TeacherResortYearsFields', () => {
  it('shows antigüedad as chips in view mode, without inputs', () => {
    const { container, cleanup } = renderFields({
      resorts: ['CERRO_CATEDRAL', 'ZERMATT'],
      yearsByResort: { CERRO_CATEDRAL: '3', ZERMATT: '1' },
      readOnly: true,
    });

    expect(container.querySelectorAll('input')).toHaveLength(0);
    expect(container.textContent).toContain('Cerro Catedral: 3 años');
    expect(container.textContent).toContain('Zermatt: 1 años');
    cleanup();
  });

  it('keeps editable year inputs only when not read-only', () => {
    const { container, cleanup } = renderFields({
      resorts: ['CERRO_CATEDRAL'],
      yearsByResort: { CERRO_CATEDRAL: '3' },
    });

    const input = container.querySelector('input[type="number"]');
    expect(input).not.toBeNull();
    expect(input.value).toBe('3');
    expect(container.textContent).not.toContain('Cerro Catedral: 3 años');
    cleanup();
  });
});
