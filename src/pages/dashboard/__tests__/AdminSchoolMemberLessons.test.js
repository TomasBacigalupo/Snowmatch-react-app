import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import palette from '../../../theme/palette';
import AdminSchoolMemberLessons from '../AdminSchoolMemberLessons';
import { SNOWMATCH_BLUE } from '../../../sections/@dashboard/general/app/memberLessonHoursUtils';

global.IS_REACT_ACT_ENVIRONMENT = true;

const mockDispatch = jest.fn();

jest.mock('react-router-dom', () => ({
  Navigate: () => null,
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, vars) => {
      const dict = {
        'adminSchoolMemberLessons.title': 'Horas de profes de escuela',
        'adminSchoolMemberLessons.heading': 'Estadísticas de clases por profesor',
        'adminSchoolMemberLessons.breadcrumbDashboard': 'Dashboard',
        'adminSchoolMemberLessons.breadcrumbAdmin': 'Admin',
        'adminSchoolMemberLessons.breadcrumbPage': 'Horas de profes de escuela',
        'adminSchoolMemberLessons.startDate': 'Fecha inicio',
        'adminSchoolMemberLessons.endDate': 'Fecha fin',
        'adminSchoolMemberLessons.quickFilters': 'Filtros rápidos',
        'adminSchoolMemberLessons.firstHalf': 'Días 1–15',
        'adminSchoolMemberLessons.secondHalf': 'Días 16–fin',
        'adminSchoolMemberLessons.fullSeason': 'Temporada completa',
        'adminSchoolMemberLessons.chartTitle': 'Horas de clase por mes',
        'adminSchoolMemberLessons.chartSubtitle': `Asignadas ${vars?.assigned || ''} h · Requeridas ${vars?.required || ''} h`,
        'adminSchoolMemberLessons.months.jun': 'Jun',
        'adminSchoolMemberLessons.months.jul': 'Jul',
        'adminSchoolMemberLessons.months.aug': 'Ago',
        'adminSchoolMemberLessons.months.sep': 'Sep',
        'adminSchoolMemberLessons.months.oct': 'Oct',
        'adminSchoolMemberLessons.empty': 'No hay profes de la escuela para este rango.',
        'adminSchoolMemberLessons.columns.name': 'Nombre',
        'adminSchoolMemberLessons.columns.email': 'Email',
        'adminSchoolMemberLessons.columns.level': 'Nivel',
        'adminSchoolMemberLessons.columns.assignedHours': 'Horas asignadas',
        'adminSchoolMemberLessons.columns.requiredHours': 'Horas requeridas',
        'adminSchoolMemberLessons.columns.total': 'Total',
        'adminSchoolMemberLessons.totalRow': 'Total',
        'adminSchoolMemberLessons.filters.level': 'Nivel',
        'adminSchoolMemberLessons.filters.allLevels': 'Todos',
        'adminSchoolMemberLessons.filters.search': 'Buscar por nombre o email',
      };
      return dict[key] || key;
    },
  }),
}));

jest.mock('../../../hooks/useAuth', () => ({
  __esModule: true,
  default: () => ({ isAdmin: true, isInitialized: true }),
}));

jest.mock('../../../hooks/useSettings', () => ({
  __esModule: true,
  default: () => ({ themeStretch: false }),
}));

jest.mock('../../../redux/store', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector) =>
    selector({
      admin: {
        memberLessonStats: [
          {
            id: 21,
            name: 'Ana',
            lastName: 'Perez',
            email: 'ana@example.com',
            level: 2,
            assignedHours: 4,
            requiredHours: 2,
          },
        ],
        isLoadingMemberLessonStats: false,
        error: null,
      },
    }),
}));

jest.mock('../../../redux/slices/admin', () => ({
  getSchoolMemberLessonStats: (from, to, businessId) => ({
    type: 'admin/getSchoolMemberLessonStats',
    from,
    to,
    businessId,
  }),
}));

jest.mock('../../../components/Page', () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

jest.mock('../../../components/HeaderBreadcrumbs', () => ({
  __esModule: true,
  default: ({ heading }) => <div>{heading}</div>,
}));

jest.mock('../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('../../../components/LoadingScreen', () => ({
  __esModule: true,
  default: () => <div>loading</div>,
}));

jest.mock('../../../components/chart', () => ({
  BaseOptionChart: () => ({}),
}));

let lastChartOptions;

jest.mock('react-apexcharts', () => ({
  __esModule: true,
  default: ({ options }) => {
    lastChartOptions = options;
    return <div>chart</div>;
  },
}));

jest.mock('@mui/x-date-pickers-pro/DateRangePicker', () => ({
  DateRangePicker: ({ value }) => (
    <div data-testid="date-range">
      {value?.[0] ? value[0].toISOString() : ''}
      {'|'}
      {value?.[1] ? value[1].toISOString() : ''}
    </div>
  ),
}));

jest.mock('@mui/x-date-pickers/LocalizationProvider', () => ({
  LocalizationProvider: ({ children }) => <div>{children}</div>,
}));

jest.mock('@mui/x-date-pickers/AdapterDateFns', () => ({
  AdapterDateFns: function AdapterDateFns() {},
}));

jest.mock('../../../sections/@dashboard/admin/list/TeacherAgendaDrawer', () => ({
  __esModule: true,
  default: () => null,
}));

const theme = createTheme({ palette: palette.light });

function formatLocalDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function renderPage() {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <AdminSchoolMemberLessons />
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

describe('AdminSchoolMemberLessons quick filters', () => {
  beforeEach(() => {
    mockDispatch.mockClear();
    lastChartOptions = undefined;
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-07-10T12:00:00'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders both half-month groups and the full season chip in one row', () => {
    const view = renderPage();
    const row = view.container.querySelector('[data-testid="school-member-lesson-quick-filters"]');

    expect(row).not.toBeNull();
    expect(row.textContent).toContain('Días 1–15');
    expect(row.textContent).toContain('Días 16–fin');
    expect(row.textContent).toContain('Temporada completa');
    expect(row.querySelector('[aria-label="Días 1–15 Jun"]')).not.toBeNull();
    expect(row.querySelector('[aria-label="Días 16–fin Oct"]')).not.toBeNull();
    expect(row.querySelectorAll('[aria-label^="Días 1–15 "]')).toHaveLength(5);
    expect(row.querySelectorAll('[aria-label^="Días 16–fin "]')).toHaveLength(5);

    view.unmount();
  });

  it('selects the first half of a month and reloads stats for that range', () => {
    const view = renderPage();
    const chip = view.container.querySelector('[aria-label="Días 1–15 Jul"]');

    act(() => {
      chip.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    const range = view.container.querySelector('[data-testid="date-range"]').textContent;
    expect(range).toContain(new Date(2026, 6, 1).toISOString());
    expect(range).toContain(new Date(2026, 6, 15).toISOString());
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'admin/getSchoolMemberLessonStats',
      from: '2026-07-01',
      to: '2026-07-15',
      businessId: 13,
    });

    view.unmount();
  });

  it('paints required hours with snowmatch blue instead of yellow', () => {
    const view = renderPage();

    expect(lastChartOptions.colors).toEqual([palette.light.primary.main, SNOWMATCH_BLUE]);
    expect(lastChartOptions.colors).not.toContain(palette.light.warning.main);

    view.unmount();
  });

  it('selects the second half of a month and can restore the full season', () => {
    const view = renderPage();
    const secondHalf = view.container.querySelector('[aria-label="Días 16–fin Ago"]');

    act(() => {
      secondHalf.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'admin/getSchoolMemberLessonStats',
      from: '2026-08-16',
      to: '2026-08-31',
      businessId: 13,
    });

    const fullSeason = Array.from(view.container.querySelectorAll('.MuiChip-root')).find(
      (el) => el.textContent === 'Temporada completa'
    );

    act(() => {
      fullSeason.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'admin/getSchoolMemberLessonStats',
      from: formatLocalDate(new Date(2026, 5, 1)),
      to: formatLocalDate(new Date(2026, 9, 31)),
      businessId: 13,
    });

    view.unmount();
  });
});
