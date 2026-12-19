import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TeacherAdminNotes from '../TeacherAdminNotes';
import {
  createTeacherAdminNote,
  fetchTeacherAdminNotes,
} from 'src/utils/adminTeacherNotes';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => {
      const dict = {
        'adminTeacherNotes.title': 'Notas internas',
        'adminTeacherNotes.privateHint': 'Solo las ven administradores y administradores de escuela. El instructor no las ve.',
        'adminTeacherNotes.empty': 'Todavía no hay notas internas para este instructor.',
        'adminTeacherNotes.loadError': 'No se pudieron cargar las notas internas.',
        'adminTeacherNotes.placeholder': 'Escribí una nota',
        'adminTeacherNotes.add': 'Agregar nota',
        'adminTeacherNotes.save': 'Guardar',
        'adminTeacherNotes.cancel': 'Cancelar',
        'adminTeacherNotes.edit': 'Editar nota',
        'adminTeacherNotes.delete': 'Borrar nota',
        'adminTeacherNotes.saveError': 'No se pudo guardar la nota.',
        'adminTeacherNotes.deleteError': 'No se pudo borrar la nota.',
        'adminTeacherNotes.roles.admin': 'Administrador',
        'adminTeacherNotes.roles.schoolAdmin': 'Administrador de escuela',
      };
      return dict[key] || key;
    },
  }),
}));

jest.mock('../../../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('src/utils/formatTime', () => ({
  fDateTime: () => '19 Dec 2026 12:00',
}));

jest.mock('src/utils/adminTeacherNotes', () => {
  const actual = jest.requireActual('src/utils/adminTeacherNotes');
  return {
    ...actual,
    fetchTeacherAdminNotes: jest.fn(),
    createTeacherAdminNote: jest.fn(),
    updateTeacherAdminNote: jest.fn(),
    deleteTeacherAdminNote: jest.fn(),
  };
});

const theme = createTheme();

async function renderNotes(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <ThemeProvider theme={theme}>
        <TeacherAdminNotes
          teacherId={42}
          currentUserId={88}
          currentUserRole="SCHOOL_ADMIN"
          {...props}
        />
      </ThemeProvider>
    );
  });
  return {
    container,
    cleanup: () => {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

describe('TeacherAdminNotes', () => {
  beforeEach(() => {
    fetchTeacherAdminNotes.mockReset();
    createTeacherAdminNote.mockReset();
  });

  it('renders notes with author, role, and body', async () => {
    fetchTeacherAdminNotes.mockResolvedValue([
      {
        id: 3,
        body: 'No está cómodo enseñando en otro idioma',
        createdAt: '2026-12-19T12:00:00.000Z',
        updatedAt: '2026-12-19T12:00:00.000Z',
        createdByUserId: 88,
        createdBy: { name: 'Escuela', lastname: 'Admin', role: 'SCHOOL_ADMIN' },
      },
    ]);

    const { container, cleanup } = await renderNotes();
    expect(container.textContent).toContain('Notas internas');
    expect(container.textContent).toContain('Escuela Admin');
    expect(container.textContent).toContain('Administrador de escuela');
    expect(container.textContent).toContain('No está cómodo enseñando en otro idioma');
    cleanup();
  });

  it('shows the empty state when the teacher has no notes', async () => {
    fetchTeacherAdminNotes.mockResolvedValue([]);
    const { container, cleanup } = await renderNotes();
    expect(container.textContent).toContain('Todavía no hay notas internas para este instructor.');
    cleanup();
  });

  it('creates a note from the composer', async () => {
    fetchTeacherAdminNotes.mockResolvedValue([]);
    createTeacherAdminNote.mockResolvedValue({
      id: 4,
      body: 'Hablar del idioma',
      createdAt: '2026-12-19T12:00:00.000Z',
      updatedAt: '2026-12-19T12:00:00.000Z',
      createdByUserId: 88,
      createdBy: { name: 'Escuela', lastname: 'Admin', role: 'SCHOOL_ADMIN' },
    });

    const { container, cleanup } = await renderNotes();
    const textarea = container.querySelector('textarea');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      setter.call(textarea, 'Hablar del idioma');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const addButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Agregar nota'
    );
    await act(async () => {
      addButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(createTeacherAdminNote).toHaveBeenCalledWith(42, 'Hablar del idioma');
    expect(container.textContent).toContain('Hablar del idioma');
    cleanup();
  });
});
