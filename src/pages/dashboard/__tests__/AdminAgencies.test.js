import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import AdminAgencies from '../AdminAgencies';

global.IS_REACT_ACT_ENVIRONMENT = true;

const mockNavigate = jest.fn();
const mockDispatch = jest.fn(() => ({ unwrap: () => Promise.resolve() }));

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector) =>
    selector({
      agency: {
        agencies: [{ id: 7, name: 'Andes Travel', phone: '111', email: 'andes@example.com' }],
        agenciesLoading: false,
        agenciesError: null,
        agencySummary: {
          bookingCount: 2,
          acceptedCount: 1,
          pendingCount: 1,
          revenueByCurrency: [],
          unpaidByCurrency: [],
          agencies: [
            {
              agencyId: 7,
              bookingCount: 2,
              acceptedCount: 1,
              pendingCount: 1,
              revenueByCurrency: [],
              unpaidByCurrency: [],
            },
          ],
        },
        agencySummaryLoading: false,
      },
    }),
}));

jest.mock('../../../redux/slices/agency', () => ({
  getAgencies: () => ({ type: 'agency/getAgencies' }),
  createAgency: () => ({ type: 'agency/createAgency' }),
  updateAgency: () => ({ type: 'agency/updateAgency' }),
  deleteAgency: () => ({ type: 'agency/deleteAgency' }),
  clearAgenciesError: () => ({ type: 'agency/clearAgenciesError' }),
  getAgencyBookingsSummary: () => ({ type: 'agency/getAgencyBookingsSummary' }),
}));

jest.mock('../../../components/Page', () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

jest.mock('../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('../../../components/Scrollbar', () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

jest.mock('../../../components/LegacyHidden', () => ({
  __esModule: true,
  default: ({ children, smUp }) => (smUp ? null : <div>{children}</div>),
}));

jest.mock('../../../sections/@dashboard/admin/agency/AgencyBookingsSummary', () => ({
  __esModule: true,
  default: () => <div>summary</div>,
}));

const theme = createTheme();

function renderPage() {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <AdminAgencies />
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

describe('AdminAgencies table actions', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockDispatch.mockClear();
  });

  it('keeps edit and delete actions and omits the view icon', () => {
    const view = renderPage();
    const text = view.container.textContent;

    expect(text).toContain('Andes Travel');
    expect(text).toContain('eva:edit-fill');
    expect(text).toContain('eva:trash-2-outline');
    expect(text).not.toContain('eva:eye-outline');
    expect(view.container.querySelector('[aria-label="Ver reservas"]')).toBeNull();

    view.unmount();
  });

  it('opens the agency detail when the row is clicked', () => {
    const view = renderPage();
    const row = Array.from(view.container.querySelectorAll('tr')).find((el) =>
      el.textContent.includes('Andes Travel')
    );

    act(() => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard/admin/agencies/7');
    view.unmount();
  });
});
