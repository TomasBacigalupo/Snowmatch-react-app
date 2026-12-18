import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import AdminUserChatList from '../AdminUserChatList';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, options = {}) => {
      const dict = {
        'adminUserChats.searchPlaceholder': 'Buscar por nombre, email, mensaje o ID',
        'adminUserChats.showingCount': `${options.shown} de ${options.total}`,
        'adminUserChats.searchEmpty': 'No hay conversaciones que coincidan con la búsqueda.',
        'adminUserChats.empty': 'No se encontraron conversaciones.',
        'adminUserChats.loadError': 'No se pudieron cargar las conversaciones.',
        'adminUserChats.retry': 'Reintentar',
        'adminUserChats.loadMore': 'Cargar más',
        'adminUserChats.loading': 'Cargando…',
        'adminUserChats.photoPreview': 'Foto',
        'adminUserChats.noMessages': 'Sin mensajes',
        'adminUserChats.roles.instructor': 'Instructor',
        'adminUserChats.roles.student': 'Alumno',
        'adminUserChats.roles.other': 'Usuario',
      };
      return dict[key] || key;
    },
  }),
}));

jest.mock('../../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('../../../../components/Scrollbar', () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

const theme = createTheme();

function renderList(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <AdminUserChatList
          conversations={[]}
          searchValue=""
          total={0}
          {...props}
        />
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

describe('AdminUserChatList', () => {
  it('shows the empty inbox copy when there are no conversations', () => {
    const view = renderList();
    expect(view.container.textContent).toContain('No se encontraron conversaciones.');
    view.unmount();
  });

  it('shows the empty search copy when a query has no matches', () => {
    const view = renderList({ hasQuery: true, searchValue: 'zzz' });
    expect(view.container.textContent).toContain('No hay conversaciones que coincidan con la búsqueda.');
    view.unmount();
  });

  it('renders participant names, preview, and selected conversation', () => {
    const onSelect = jest.fn();
    const view = renderList({
      selectedId: '7',
      total: 1,
      conversations: [
        {
          conversationId: 7,
          createdAt: '2026-07-01T12:00:00',
          participants: [
            { id: '1', name: 'Luis', lastname: 'Gómez', role: 'STUDENT' },
            { id: '2', name: 'Ana', lastname: 'Pérez', role: 'TEACHER' },
          ],
          messages: [{ body: 'Nos vemos', contentType: 'text', createdAt: '2026-07-01T12:00:00' }],
        },
      ],
      onSelect,
    });

    expect(view.container.textContent).toContain('Luis Gómez');
    expect(view.container.textContent).toContain('Ana Pérez');
    expect(view.container.textContent).toContain('Nos vemos');
    expect(view.container.textContent).toContain('1 de 1');

    const button = view.container.querySelector('.MuiListItemButton-root');
    act(() => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onSelect).toHaveBeenCalledWith('7');
    view.unmount();
  });
});
