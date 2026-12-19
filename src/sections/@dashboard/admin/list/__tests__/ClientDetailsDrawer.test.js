import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import ClientDetailsDrawer from '../ClientDetailsDrawer';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('src/hooks/useLocales', () => ({
  __esModule: true,
  default: () => ({
    translate: (key) => {
      const dict = {
        'adminClients.drawer.identity': 'Identidad',
        'adminClients.drawer.contact': 'Contacto',
        'adminClients.drawer.skiProfile': 'Perfil de ski',
        'adminClients.drawer.account': 'Cuenta',
        'adminClients.drawer.social': 'Redes',
        'adminClients.drawer.studentGoal': 'Objetivo',
        'adminClients.drawer.howToLearnLabel': 'Cómo quiere aprender',
        'adminClients.drawer.signupSource': 'Origen',
        'adminClients.drawer.bookings': 'Reservas',
        'adminClients.drawer.group': 'Grupo',
        'adminClients.drawer.noBookings': 'No hay reservas para este cliente.',
        'adminClients.drawer.noGroup': 'Sin miembros en el grupo.',
        'adminClients.drawer.linkedClients': 'Fichas de escuela',
        'adminClients.table.level': 'Nivel',
        'adminClients.table.email': 'Email',
        'adminClients.summary.source.google': 'Google',
        'school.clients.form.INTERMEDIATE': 'Intermedio',
        'studentStepper.goalStep.options.FIND_INSTRUCTORS.label': 'Encontrar instructores',
      };
      return dict[key] || key;
    },
  }),
}));

jest.mock('src/components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('src/components/Label', () => ({
  __esModule: true,
  default: ({ children }) => <span>{children}</span>,
}));

jest.mock('notistack', () => ({
  useSnackbar: () => ({ enqueueSnackbar: jest.fn() }),
}));

jest.mock('src/redux/store', () => ({
  useDispatch: () => jest.fn(),
}));

const mockAxiosGet = jest.fn();
jest.mock('src/utils/axios', () => ({
  __esModule: true,
  default: {
    get: (...args) => mockAxiosGet(...args),
  },
}));

const theme = createTheme();

async function renderDrawer(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <ThemeProvider theme={theme}>
        <ClientDetailsDrawer
          open
          onClose={() => {}}
          client={{ id: 44, name: 'Ana', lastname: 'Perez', email: 'ana@example.com' }}
          {...props}
        />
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

describe('ClientDetailsDrawer', () => {
  beforeEach(() => {
    mockAxiosGet.mockReset();
    mockAxiosGet.mockImplementation(async (url) => {
      if (String(url).includes('/team-members')) return { data: [] };
      if (String(url).includes('/bookings/filter')) return { data: [] };
      return {
        data: {
          id: 44,
          name: 'Ana',
          lastname: 'Perez',
          email: 'ana@example.com',
          studentLevel: 'INTERMEDIATE',
          studentGoal: 'FIND_INSTRUCTORS',
          howToLearn: 'IN_PERSON_WITH_TEACHER',
          sports: ['SKI'],
          resortsEnum: ['CERRO_CATEDRAL'],
          signupSource: 'google',
          birth: '1994-05-12',
          gender: 'F',
          country: 'Argentina',
          description: 'Viaja en familia',
          username: 'ana@example.com',
          school: 'Catedral Ski',
          state: 'AVAILABLE',
          isAuthorized: true,
          stars: 4,
          likes: 2,
          proCheckCredits: 3,
          aiCredits: 1,
          linkedClients: [{ id: 9, name: 'Ana', lastname: 'Perez', notes: 'Cliente frecuente' }],
        },
      };
    });
  });

  it('shows stored student profile fields after the detail request', async () => {
    const view = await renderDrawer();
    const text = document.body.textContent;
    expect(text).toContain('Ana Perez');
    expect(text).toContain('Identidad');
    expect(text).toContain('Perfil de ski');
    expect(text).toContain('Intermedio');
    expect(text).toContain('Encontrar instructores');
    expect(text).toContain('Google');
    expect(text).toContain('Argentina');
    expect(text).toContain('Viaja en familia');
    expect(text).toContain('Cliente frecuente');
    expect(text).not.toContain('Catedral Ski');
    expect(text).not.toContain('Usuario');
    expect(text).not.toContain('Estado');
    expect(text).not.toContain('Autorizado');
    expect(text).not.toContain('Estrellas');
    expect(text).not.toContain('Créditos Pro Check');
    expect(text).not.toContain('Créditos IA');
    expect(text).not.toContain('Likes');
    expect(text).not.toContain('AVAILABLE');
    view.unmount();
  });
});
