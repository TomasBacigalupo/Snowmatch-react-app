import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import BookingDetailsDrawer from '../BookingDetailsDrawer';

global.IS_REACT_ACT_ENVIRONMENT = true;

const mockDispatch = jest.fn(() => Promise.resolve([]));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, vars) => vars?.defaultValue || key,
    i18n: { language: 'es' },
  }),
}));

jest.mock('notistack', () => ({
  useSnackbar: () => ({ enqueueSnackbar: jest.fn() }),
}));

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
}));

jest.mock('../../../../../hooks/useAuth', () => ({
  __esModule: true,
  default: () => ({ isResortAdmin: false }),
}));

jest.mock('src/hooks/useResponsive', () => ({
  __esModule: true,
  default: () => true,
}));

jest.mock('../../../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('../../../../../components/Label', () => ({
  __esModule: true,
  default: ({ children }) => <span>{children}</span>,
}));

jest.mock('@fullcalendar/react', () => ({
  __esModule: true,
  default: () => <div>calendar</div>,
}));

jest.mock('@fullcalendar/daygrid', () => ({}));
jest.mock('@fullcalendar/timegrid', () => ({}));
jest.mock('@fullcalendar/interaction', () => ({}));
jest.mock('@fullcalendar/core/locales/es', () => ({}));
jest.mock('@fullcalendar/core/locales/en-gb', () => ({}));
jest.mock('@fullcalendar/core/locales/pt-br', () => ({}));

jest.mock('../../../calendar', () => ({
  CalendarStyle: ({ children }) => <div>{children}</div>,
  CalendarToolbar: () => null,
}));

jest.mock('../BookingEditModal', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../BookingIntentEditModal', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../PayoutEditModal', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../ReassignTeacherDrawer', () => ({
  __esModule: true,
  default: () => <div>reassign-drawer</div>,
}));

jest.mock('../BookingRentalFulfillmentSection', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../BookingCapacityEditor', () => ({
  __esModule: true,
  default: () => <div>capacity-editor</div>,
}));

jest.mock('../../../../../redux/slices/bookings', () => ({
  createPayout: jest.fn(),
  openTeacherInvoice: jest.fn(),
}));

jest.mock('src/redux/slices/admin', () => ({
  fetchPayouts: jest.fn(),
  setBookingInvoiceCreated: jest.fn(),
  rosterStudentOntoBooking: jest.fn(),
  rosterClientOntoBooking: jest.fn(),
  searchBookingRosterCandidates: jest.fn(),
  updateBookingHeadcount: jest.fn(),
  removeRosterStudentFromBooking: jest.fn(),
  removeRosterClientFromBooking: jest.fn(),
}));

jest.mock('../../../../../utils/axios', () => ({
  __esModule: true,
  default: { get: jest.fn(() => Promise.resolve({ data: [] })) },
}));

const theme = createTheme();

const booking = {
  id: 88,
  type: 'ASSIGNED',
  state: 'ACCEPTED',
  paymentStatus: 'PAID',
  student: { id: 1, name: 'Lucia', lastname: 'Perez' },
  teacher: { id: 2, name: 'Ana', lastname: 'Gomez' },
  eventList: [{ start: '2026-07-10T12:00:00.000Z', end: '2026-07-10T16:00:00.000Z' }],
};

function renderDrawer(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <BookingDetailsDrawer open onClose={() => {}} booking={booking} {...props} />
      </ThemeProvider>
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

describe('BookingDetailsDrawer readOnly', () => {
  beforeEach(() => {
    mockDispatch.mockClear();
  });

  it('shows reassignment and edit actions for platform admins', () => {
    const view = renderDrawer();
    expect(document.body.textContent).toContain('adminBookings.drawer.reassignTeacher');
    expect(document.body.querySelector('[aria-label="adminBookings.drawer.edit"]')).not.toBeNull();
    expect(document.body.textContent).toContain('capacity-editor');
    view.unmount();
  });

  it('hides reassignment, edit, roster, and headcount actions when readOnly', () => {
    const view = renderDrawer({ readOnly: true });
    expect(document.body.textContent).not.toContain('adminBookings.drawer.reassignTeacher');
    expect(document.body.textContent).not.toContain('adminBookings.drawer.assignTeacher');
    expect(document.body.querySelector('[aria-label="adminBookings.drawer.edit"]')).toBeNull();
    expect(document.body.textContent).not.toContain('capacity-editor');
    expect(document.body.textContent).not.toContain('adminBookings.drawer.addStudentToClass');
    expect(document.body.textContent).toContain('Ana Gomez');
    view.unmount();
  });
});
