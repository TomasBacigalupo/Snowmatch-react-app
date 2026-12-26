import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import AdminCreateBookingReview from '../AdminCreateBookingReview';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, vars) => {
      if (key === 'adminBookings.createStepper.review.personsSummary') {
        return `${vars?.adults || 0} adultos, ${vars?.children || 0} niños`;
      }
      const dict = {
        'adminBookings.createStepper.reviewTitle': 'Revisión',
        'adminBookings.createStepper.review.edit': 'Editar',
        'adminBookings.createStepper.review.client': 'Cliente',
        'adminBookings.createStepper.review.persons': 'Personas',
        'adminBookings.createStepper.review.lesson': 'Clase',
        'adminBookings.createStepper.review.payment': 'Pago',
        'adminBookings.createStepper.review.teacher': 'Instructor',
        'adminBookings.createStepper.review.total': 'Total',
        'adminBookings.createStepper.noClient': 'Sin cliente',
        'adminBookings.createStepper.pendingTeacher': 'Pendiente (sin instructor)',
        'adminBookings.createStepper.willConfirm': 'Se creará una reserva confirmada.',
        'adminBookings.createStepper.willPending': 'Se guardará como reserva pendiente.',
        'adminBookings.rental.createSectionTitle': 'Datos del alquiler',
        'adminBookings.rental.tableItem': 'Ítem',
      };
      return dict[key] || key;
    },
    i18n: { language: 'es' },
  }),
}));

const theme = createTheme();

const baseForm = {
  student: { id: 1, name: 'Ana', lastname: 'Lopez', email: 'ana@example.com', cellphone: '111' },
  teacher: { id: 8, name: 'Luis', lastname: 'Gomez' },
  adults: 2,
  children: 1,
  resort: 'CERRO_CATEDRAL',
  dateTimes: [{ date: '2026-07-12', time: 'ALL_DAY', price: '120000' }],
  currency: 'ARS',
  paymentStatus: 'PAID',
  paymentMethod: 'CASH',
  bookingType: 'ASSIGNED',
  includesLaunch: false,
  includesEquipment: false,
  showPriceToTeacher: false,
  needTeacherInvoice: false,
  comment: '',
  internalComment: '',
  rental: {},
};

function renderReview(props) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <AdminCreateBookingReview
          formData={baseForm}
          totalPrice={120000}
          resolvedTeacherId={8}
          {...props}
        />
      </ThemeProvider>
    );
  });
  return { container, root };
}

describe('AdminCreateBookingReview', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('jumps back to the matching step from each edit action', () => {
    const onEditStep = jest.fn();
    const { container } = renderReview({ onEditStep });

    const clientEdit = container.querySelector('[data-testid="review-client-card"] button');
    const lessonEdit = container.querySelector('[data-testid="review-lesson-card"] button');
    const paymentEdit = container.querySelector('[data-testid="review-payment-card"] button');
    const teacherEdit = container.querySelector('[data-testid="review-teacher-card"] button');

    act(() => {
      clientEdit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    act(() => {
      lessonEdit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    act(() => {
      paymentEdit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    act(() => {
      teacherEdit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(onEditStep.mock.calls.map((call) => call[0])).toEqual([0, 1, 2, 3]);
  });

  it('hides the rental card when equipment is not included', () => {
    const { container } = renderReview();
    expect(container.querySelector('[data-testid="review-rental-card"]')).toBeNull();
    expect(container.textContent).toContain('Ana Lopez');
    expect(container.textContent).toContain('2 adultos, 1 niños');
  });

  it('shows rental details when equipment is included', () => {
    const { container } = renderReview({
      formData: {
        ...baseForm,
        includesEquipment: true,
        rental: {
          itemId: 4,
          startDate: '2026-07-12',
          endDate: '2026-07-12',
          unitsReserved: 1,
          renterFirstName: 'Ana',
          renterLastName: 'Lopez',
          renterSkiLevel: 'INTERMEDIATE',
          rentalFulfillment: 'PICKUP_IN_SHOP',
        },
      },
      rentalItems: [{ id: 4, name: 'Ski pack' }],
    });

    expect(container.querySelector('[data-testid="review-rental-card"]')).not.toBeNull();
    expect(container.textContent).toContain('Ski pack');
  });
});
