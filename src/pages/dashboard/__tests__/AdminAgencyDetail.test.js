import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import AdminAgencyDetail from '../AdminAgencyDetail';

global.IS_REACT_ACT_ENVIRONMENT = true;

const mockNavigate = jest.fn();
const mockDispatch = jest.fn();

let mockState;
let mockAuth;
let mockParams;

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useParams: () => mockParams,
  Navigate: ({ to }) => <div>redirect:{to}</div>,
}));

jest.mock('../../../hooks/useAuth', () => ({
  __esModule: true,
  default: () => mockAuth,
}));

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector) => selector(mockState),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, vars) => {
      if (key === 'adminAgencyDetail.selectedCount') {
        return `${vars?.count || 0} reserva(s) seleccionada(s)`;
      }
      return key;
    },
  }),
}));

jest.mock('@react-pdf/renderer', () => ({
  PDFDownloadLink: ({ children }) => children({ loading: false }),
}));

jest.mock('../../../hooks/useSettings', () => ({
  __esModule: true,
  default: () => ({ themeStretch: false }),
}));

jest.mock('../../../redux/slices/agency', () => ({
  getAgency: (id) => ({ type: 'agency/getAgency', id }),
  clearAgency: () => ({ type: 'agency/clearAgency' }),
  clearAgenciesError: () => ({ type: 'agency/clearAgenciesError' }),
}));

jest.mock('../../../redux/slices/admin', () => ({
  getBookings: (...args) => ({ type: 'admin/getBookings', args }),
}));

jest.mock('../../../components/Page', () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

jest.mock('../../../components/HeaderBreadcrumbs', () => ({
  __esModule: true,
  default: ({ heading, action }) => (
    <div>
      {heading}
      {action}
    </div>
  ),
}));

jest.mock('../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('../../../sections/@dashboard/admin/agency/AgencyPaymentPDF', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../../../sections/@dashboard/admin/list/AdminBookingTableCard', () => ({
  __esModule: true,
  default: ({ row }) => <div>booking-card-{row.id}</div>,
}));

jest.mock('../../../sections/@dashboard/admin/list/BookingDetailsDrawer', () => ({
  __esModule: true,
  default: ({ readOnly }) => <div data-testid="lesson-drawer">{readOnly ? 'readonly' : 'editable'}</div>,
}));

jest.mock('../../../sections/@dashboard/admin/list/GearBookingDetailsDrawer', () => ({
  __esModule: true,
  default: ({ readOnly }) => <div data-testid="gear-drawer">{readOnly ? 'readonly' : 'editable'}</div>,
}));

const theme = createTheme();

const loadedAgency = {
  id: 13,
  name: 'Andes Travel',
  phone: '111',
  email: 'andes@example.com',
};

const loadedBooking = {
  id: 88,
  state: 'ACCEPTED',
  paymentStatus: 'PAID',
  price: 120000,
  currency: 'ARS',
  resort: 'Catedral',
  student: { name: 'Lucia', lastname: 'Perez' },
  teacher: { name: 'Ana', lastname: 'Gomez' },
  eventList: [{ start: '2026-07-10T12:00:00.000Z', end: '2026-07-10T16:00:00.000Z' }],
};

function renderPage() {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <AdminAgencyDetail />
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

describe('AdminAgencyDetail loading skeletons', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockDispatch.mockClear();
    mockParams = { id: '13' };
    mockAuth = { isAgencyAdmin: false, user: { role: 'ADMIN' } };
    mockState = {
      agency: {
        agency: null,
        agencyLoading: true,
        agenciesError: null,
      },
      admin: {
        bookings: [],
        isLoadingBookings: true,
      },
    };
  });

  it('shows a page skeleton while the agency loads and omits loading copy or spinners', () => {
    const view = renderPage();

    expect(view.container.querySelector('[data-testid="agency-detail-skeleton"]')).not.toBeNull();
    expect(view.container.querySelector('[data-testid="agency-bookings-skeleton"]')).not.toBeNull();
    expect(view.container.querySelectorAll('.MuiSkeleton-root').length).toBeGreaterThan(8);
    expect(view.container.textContent).not.toContain('Cargando');
    expect(view.container.querySelector('.MuiCircularProgress-root')).toBeNull();
    expect(view.container.textContent).not.toContain('No se encontró la agencia.');

    view.unmount();
  });

  it('shows KPI and booking skeletons while bookings load for a ready agency', () => {
    mockState = {
      agency: {
        agency: loadedAgency,
        agencyLoading: false,
        agenciesError: null,
      },
      admin: {
        bookings: [],
        isLoadingBookings: true,
      },
    };

    const view = renderPage();

    expect(view.container.textContent).toContain('Andes Travel');
    expect(view.container.querySelector('[data-testid="agency-detail-kpi-skeleton"]')).not.toBeNull();
    expect(view.container.querySelector('[data-testid="agency-bookings-skeleton"]')).not.toBeNull();
    expect(view.container.textContent).not.toContain('Cargando reservas');
    expect(view.container.querySelector('.MuiCircularProgress-root')).toBeNull();
    expect(view.container.textContent).not.toContain('No hay reservas para esta agencia');

    view.unmount();
  });

  it('renders agency bookings after loading finishes', () => {
    mockState = {
      agency: {
        agency: loadedAgency,
        agencyLoading: false,
        agenciesError: null,
      },
      admin: {
        bookings: [loadedBooking],
        isLoadingBookings: false,
      },
    };

    const view = renderPage();

    expect(view.container.querySelector('[data-testid="agency-detail-skeleton"]')).toBeNull();
    expect(view.container.querySelector('[data-testid="agency-bookings-skeleton"]')).toBeNull();
    expect(view.container.textContent).toContain('Andes Travel');
    expect(view.container.textContent).toContain('#88');
    expect(view.container.textContent).toContain('1 resultado');
    expect(view.container.textContent).not.toContain('Cargando');
    expect(view.container.textContent).toContain('Volver');

    view.unmount();
  });

  it('hides the agencies back action for an agency admin and opens a read-only drawer', () => {
    mockAuth = { isAgencyAdmin: true, user: { role: 'AGENCY_ADMIN', managedAgencyId: 13 } };
    mockState = {
      agency: {
        agency: loadedAgency,
        agencyLoading: false,
        agenciesError: null,
      },
      admin: {
        bookings: [loadedBooking],
        isLoadingBookings: false,
      },
    };

    const view = renderPage();

    expect(view.container.textContent).toContain('Andes Travel');
    expect(view.container.textContent).not.toContain('Volver');

    const bookingRow = Array.from(view.container.querySelectorAll('tr')).find((row) =>
      row.textContent.includes('#88')
    );
    expect(bookingRow).toBeTruthy();
    act(() => {
      bookingRow.click();
    });

    expect(view.container.querySelector('[data-testid="lesson-drawer"]')?.textContent).toBe('readonly');

    view.unmount();
  });

  it('redirects an agency admin who opens another agency', () => {
    mockParams = { id: '99' };
    mockAuth = { isAgencyAdmin: true, user: { role: 'AGENCY_ADMIN', managedAgencyId: 13 } };
    mockState = {
      agency: {
        agency: loadedAgency,
        agencyLoading: false,
        agenciesError: null,
      },
      admin: {
        bookings: [],
        isLoadingBookings: false,
      },
    };

    const view = renderPage();
    expect(view.container.textContent).toContain('redirect:/dashboard/admin/agencies/13');
    view.unmount();
  });
});
