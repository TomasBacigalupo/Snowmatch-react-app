import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TeacherDetailsDrawer, { teacherDrawerVisibleMaxHeight } from '../TeacherDetailsDrawer';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('notistack', () => ({
  useSnackbar: () => ({ enqueueSnackbar: jest.fn() }),
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, vars) => {
      const dict = {
        'adminReview.drawer.status': 'Estado',
        'adminReview.drawer.authorizedYes': 'Autorizado',
        'adminReview.drawer.authorizedNo': 'No autorizado',
        'adminReview.drawer.priority': `Prioridad ${vars?.priority ?? ''}`,
        'adminReview.drawer.level': `Nivel ${vars?.level ?? ''}`,
        'adminReview.drawer.roleAndLevel': 'Rol y nivel',
        'adminReview.drawer.role': `Rol ${vars?.role ?? ''}`,
        'adminReview.drawer.contact': 'Contacto',
        'adminReview.drawer.email': `Email ${vars?.email ?? ''}`,
        'adminReview.drawer.phone': `Teléfono ${vars?.phone ?? ''}`,
        'adminReview.drawer.countryCode': `Código ${vars?.code ?? ''}`,
        'adminReview.drawer.resorts': 'Centros',
        'adminReview.drawer.resortYears': 'Años en el centro',
        'adminReview.drawer.sports': 'Deportes',
        'adminReview.drawer.languages': 'Idiomas',
        'adminReview.drawer.editTeacherData': 'Editar datos del instructor',
        'adminReview.menu.wapp': 'WhatsApp',
        'adminReview.menu.events': 'Eventos',
        'adminReview.menu.edit': 'Editar',
        'adminReview.menu.decline': 'Rechazar',
        'adminTeacherCertificates.title': 'Certificados',
      };
      return dict[key] || key;
    },
  }),
}));

jest.mock('src/hooks/useAuth', () => ({
  __esModule: true,
  default: () => ({
    isAdmin: true,
    user: { id: 1, role: 'ADMIN' },
  }),
}));

jest.mock('src/redux/store', () => ({
  useDispatch: () => jest.fn(),
}));

jest.mock('src/redux/slices/admin', () => ({
  editTeacher: jest.fn(),
  getTeachers: jest.fn(),
}));

const mockAxiosGet = jest.fn();
jest.mock('src/utils/axios', () => ({
  __esModule: true,
  default: {
    get: (...args) => mockAxiosGet(...args),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('src/components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('../TeacherAdminNotes', () => ({
  __esModule: true,
  default: () => <div>Notas internas</div>,
}));

jest.mock('../TeacherBlockLimits', () => ({
  __esModule: true,
  default: () => <div>Límites de bloqueo</div>,
}));

jest.mock('../InstructorCertificateDetailsDrawer', () => ({
  __esModule: true,
  default: () => null,
}));

const theme = createTheme();

const teacher = {
  id: 2403,
  name: 'Big',
  lastname: 'Fff',
  email: 'big@example.com',
  cellphone: '595322989',
  countryCode: '',
  role: 'TEACHER',
  level: 2,
  priority: 1,
  state: 'AVAILABLE',
  isAuthorized: true,
  sports: ['SKI'],
  languages: ['Español'],
  resortsEnum: ['CERRO_CATEDRAL'],
};

async function renderDrawer(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <ThemeProvider theme={theme}>
        <TeacherDetailsDrawer open onClose={() => {}} teacher={teacher} {...props} />
      </ThemeProvider>
    );
  });
  await act(async () => {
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

function overflowYOf(element) {
  return window.getComputedStyle(element).overflowY;
}

describe('teacherDrawerVisibleMaxHeight', () => {
  it('caps the panel to the space left in the viewport', () => {
    expect(teacherDrawerVisibleMaxHeight(820, 507)).toBe(297);
    expect(teacherDrawerVisibleMaxHeight(820, 88)).toBe(716);
  });

  it('keeps a usable minimum when the panel starts near the bottom', () => {
    expect(teacherDrawerVisibleMaxHeight(820, 780)).toBe(240);
  });
});

describe('TeacherDetailsDrawer', () => {
  beforeEach(() => {
    mockAxiosGet.mockReset();
    mockAxiosGet.mockImplementation(async (url) => {
      if (String(url).includes('/api/enums/resorts')) return { data: ['CERRO_CATEDRAL'] };
      return { data: [] };
    });
  });

  it('keeps the inline teacher panel vertically scrollable', async () => {
    const view = await renderDrawer({ variant: 'inline' });
    const panel = document.querySelector('[data-testid="teacher-details-panel"]');
    const scrollBody = document.querySelector('[data-testid="teacher-details-scroll"]');

    expect(panel).toBeTruthy();
    expect(scrollBody).toBeTruthy();
    expect(document.body.textContent).toContain('Big Fff');
    expect(window.getComputedStyle(panel).overflow).toBe('hidden');
    expect(window.getComputedStyle(panel).maxHeight).toMatch(/px|vh/);
    expect(overflowYOf(scrollBody)).toBe('auto');
    expect(['0', '0px']).toContain(window.getComputedStyle(scrollBody).minHeight);

    view.unmount();
  });

  it('keeps the overlay teacher drawer vertically scrollable', async () => {
    const view = await renderDrawer({ variant: 'overlay' });
    const drawerPaper = document.querySelector('.MuiDrawer-paper');
    const scrollBody = document.querySelector('[data-testid="teacher-details-scroll"]');

    expect(drawerPaper).toBeTruthy();
    expect(scrollBody).toBeTruthy();
    expect(window.getComputedStyle(drawerPaper).overflow).toBe('hidden');
    expect(window.getComputedStyle(drawerPaper).display).toBe('flex');
    expect(overflowYOf(scrollBody)).toBe('auto');
    expect(['0', '0px']).toContain(window.getComputedStyle(scrollBody).minHeight);

    view.unmount();
  });
});
