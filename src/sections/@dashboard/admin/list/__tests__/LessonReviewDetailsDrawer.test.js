import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LessonReviewDetailsDrawer from '../LessonReviewDetailsDrawer';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => {
      const dict = {
        'adminReviews.drawer.title': 'Detalle de la review',
        'adminReviews.drawer.empty': 'No hay una review seleccionada.',
        'adminReviews.drawer.fun': 'Diversión',
        'adminReviews.drawer.safety': 'Seguridad',
        'adminReviews.drawer.studentEmail': 'Email del alumno',
        'adminReviews.drawer.instructorEmail': 'Email del instructor',
        'adminReviews.table.date': 'Fecha',
        'adminReviews.table.stars': 'Estrellas',
        'adminReviews.table.comment': 'Comentario',
        'adminReviews.table.student': 'Alumno',
        'adminReviews.table.instructor': 'Instructor',
        'adminReviews.table.booking': 'Reserva',
        'adminReviews.table.resort': 'Centro',
      };
      return dict[key] || key;
    },
  }),
}));

jest.mock('../../../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

const theme = createTheme();

function renderDrawer(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <LessonReviewDetailsDrawer open onClose={() => {}} review={null} {...props} />
      </ThemeProvider>,
    );
  });
  return {
    container,
    unmount: () => {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

describe('LessonReviewDetailsDrawer', () => {
  it('shows the full review, including fun, safety, and emails', () => {
    const view = renderDrawer({
      review: {
        id: 9,
        rateDate: '2026-08-01T14:30:00',
        stars: 5,
        fun: 4,
        safety: 3,
        comment: 'Excelente clase, muy paciente con los nenes.',
        bookingId: 44,
        resort: 'CERRO_CATEDRAL',
        rater: { id: 1, name: 'Ana', lastname: 'Pérez', email: 'ana@example.com' },
        instructor: { id: 2, name: 'Luis', lastname: 'Gómez', email: 'luis@example.com' },
      },
    });

    const text = document.body.textContent;
    expect(text).toContain('Detalle de la review');
    expect(text).toContain('Excelente clase, muy paciente con los nenes.');
    expect(text).toContain('Ana Pérez');
    expect(text).toContain('ana@example.com');
    expect(text).toContain('Luis Gómez');
    expect(text).toContain('luis@example.com');
    expect(text).toContain('Diversión');
    expect(text).toContain('Seguridad');
    expect(text).toContain('44');
    view.unmount();
  });

  it('hides fun and safety when those scores are missing', () => {
    const view = renderDrawer({
      review: {
        id: 10,
        stars: 4,
        fun: null,
        safety: null,
        comment: 'Bien',
        rater: { name: 'Ana' },
        instructor: { name: 'Luis' },
      },
    });

    const text = document.body.textContent;
    expect(text).toContain('Bien');
    expect(text).not.toContain('Diversión');
    expect(text).not.toContain('Seguridad');
    view.unmount();
  });

  it('shows the empty copy when no review is selected', () => {
    const view = renderDrawer({ review: null });
    expect(document.body.textContent).toContain('No hay una review seleccionada.');
    view.unmount();
  });

  it('closes from the close button', () => {
    const onClose = jest.fn();
    const view = renderDrawer({
      onClose,
      review: { id: 11, stars: 5, comment: 'Ok' },
    });

    const closeButton = document.body.querySelector('button');
    act(() => {
      closeButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).toHaveBeenCalled();
    view.unmount();
  });
});
