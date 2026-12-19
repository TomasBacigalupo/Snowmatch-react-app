import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import AdminGroupLessonProductSummary from '../AdminGroupLessonProductSummary';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => {
      const dict = {
        'adminGroupLessonProduct.stats.bookings': 'Reservas',
        'adminGroupLessonProduct.stats.revenue': 'Ingresos',
        'adminGroupLessonProduct.stats.averageStars': 'Promedio de estrellas',
        'adminGroupLessonProduct.stats.reviews': 'Reviews',
        'adminGroupLessonProduct.stats.bookingsWithoutReview': 'Reservas sin review',
      };
      return dict[key] || key;
    },
  }),
}));

const theme = createTheme();

describe('AdminGroupLessonProductSummary', () => {
  it('renders product KPIs', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => {
      root.render(
        <ThemeProvider theme={theme}>
          <AdminGroupLessonProductSummary
            overview={{
              bookingCount: 3,
              revenue: 160000,
              currency: 'ARS',
              averageStars: 4.5,
              reviewCount: 2,
              bookingsWithoutReview: 1,
            }}
          />
        </ThemeProvider>,
      );
    });

    expect(container.textContent).toContain('Reservas');
    expect(container.textContent).toContain('Ingresos');
    expect(container.textContent).toContain('4.5');
    expect(container.textContent).toContain('Reviews');
    expect(container.textContent).toContain('Reservas sin review');

    act(() => root.unmount());
    container.remove();
  });
});
