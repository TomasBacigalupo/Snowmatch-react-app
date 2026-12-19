import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import AdminGearBookingDetail from '../AdminGearBookingDetail';

global.IS_REACT_ACT_ENVIRONMENT = true;

const mockNavigate = jest.fn();
const mockDispatch = jest.fn();
const mockAxiosGet = jest.fn();
const mockTranslate = (key, vars) => {
  if (vars?.id != null) return `${key}:${vars.id}`;
  return key;
};

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useParams: () => ({ id: '42' }),
}));

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: mockTranslate,
  }),
}));

jest.mock('notistack', () => ({
  useSnackbar: () => ({ enqueueSnackbar: jest.fn() }),
}));

jest.mock('../../../hooks/useSettings', () => ({
  __esModule: true,
  default: () => ({ themeStretch: false }),
}));

jest.mock('../../../components/Page', () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

jest.mock('../../../components/HeaderBreadcrumbs', () => ({
  __esModule: true,
  default: ({ heading, action }) => (
    <div>
      <div>{heading}</div>
      {action}
    </div>
  ),
}));

jest.mock('../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('../../../redux/slices/admin', () => ({
  fetchAdminBookingById: (id) => ({ type: 'admin/fetchAdminBookingById', id }),
}));

jest.mock('src/utils/axios', () => ({
  __esModule: true,
  default: {
    get: (...args) => mockAxiosGet(...args),
  },
}));

jest.mock('../../../sections/@dashboard/admin/list/GearBookingEditModal', () => ({
  __esModule: true,
  default: () => null,
}));

const theme = createTheme();

const gearBooking = {
  id: 42,
  type: 'GEAR_ONLY',
  state: 'ACCEPTED',
  paymentStatus: 'PAID',
  price: 85000,
  resort: 'CERRO_CATEDRAL',
  bookingPaymentMethod: 'CASH',
  student: { name: 'Lucia', lastname: 'Perez', countryCode: '54', cellphone: '2944123456' },
};

const rentalLines = [
  {
    id: 1,
    itemName: 'Casco infantil',
    startDate: '2026-07-10',
    endDate: '2026-07-12',
    renterFirstName: 'Lucia',
    renterLastName: 'Perez',
    renterHeightCm: 140,
    renterWeightKg: 35,
    renterFootLengthCm: 22,
    renterSkiLevel: 'BEGINNER',
  },
  {
    id: 2,
    itemName: 'Bastones junior',
    startDate: '2026-07-10',
    endDate: '2026-07-12',
    renterFirstName: 'Lucia',
    renterLastName: 'Perez',
    renterHeightCm: 140,
    renterWeightKg: 35,
    renterFootLengthCm: 22,
    renterSkiLevel: 'BEGINNER',
  },
];

async function renderPage() {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <ThemeProvider theme={theme}>
        <AdminGearBookingDetail />
      </ThemeProvider>,
    );
  });
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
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

describe('AdminGearBookingDetail', () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    mockDispatch.mockReset();
    mockAxiosGet.mockReset();
    mockAxiosGet.mockResolvedValue({ data: [] });
  });

  it('loads the rental and lists every product on that booking', async () => {
    mockDispatch.mockResolvedValue(gearBooking);
    mockAxiosGet.mockResolvedValue({ data: rentalLines });

    const view = await renderPage();

    expect(mockDispatch).toHaveBeenCalledWith({ type: 'admin/fetchAdminBookingById', id: '42' });
    expect(mockAxiosGet).toHaveBeenCalledWith('/api/rental/admin/reservations/booking/42');
    expect(view.container.textContent).toContain('adminBookings.gearDetail.heading:42');
    expect(view.container.textContent).toContain('Lucia Perez');
    expect(view.container.textContent).toContain('Casco infantil');
    expect(view.container.textContent).toContain('Bastones junior');

    view.unmount();
  });

  it('shows not found when the booking is not a gear rental', async () => {
    mockDispatch.mockResolvedValue({ id: 42, type: 'ASSIGNED' });

    const view = await renderPage();

    expect(view.container.textContent).toContain('adminBookings.gearDetail.notFound');
    expect(mockAxiosGet).not.toHaveBeenCalled();

    view.unmount();
  });

  it('shows a load error when the booking request fails', async () => {
    mockDispatch.mockRejectedValue('boom');

    const view = await renderPage();

    expect(view.container.textContent).toContain('boom');
    expect(view.container.textContent).toContain('adminBookings.gearDetail.retry');

    view.unmount();
  });
});
