import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TeacherCertificatesList from '../TeacherCertificatesList';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => {
      const dict = {
        'adminTeacherCertificates.empty': 'Este instructor todavía no subió certificados.',
        'adminTeacherCertificates.loadError': 'No se pudieron cargar los certificados.',
        'adminTeacherCertificates.states.pending': 'En revisión',
        'adminTeacherCertificates.states.verified': 'Verificado',
        'adminTeacherCertificates.states.rejected': 'Rechazado',
        'adminTeacherCertificates.states.unknown': 'Sin estado',
      };
      return dict[key] || key;
    },
  }),
}));

const theme = createTheme();

function renderList(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <TeacherCertificatesList {...props} />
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

describe('TeacherCertificatesList', () => {
  it('renders the selected teacher certificates and their review state', () => {
    const onSelect = jest.fn();
    const { container, cleanup } = renderList({
      certificates: [
        {
          id: 9,
          state: 'NEEDS_VERIFICATION',
          requirement: { name: 'AADIDESS', resort: 'CERRO_CATEDRAL' },
        },
      ],
      onSelect,
    });

    expect(container.textContent).toContain('AADIDESS');
    expect(container.textContent).toContain('En revisión');
    const title = Array.from(container.querySelectorAll('*')).find(
      (node) => node.childNodes.length === 1 && node.textContent === 'AADIDESS'
    );
    act(() => {
      title.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 9 }));
    cleanup();
  });

  it('shows the empty state when the selected teacher has no certificates', () => {
    const { container, cleanup } = renderList({ certificates: [] });
    expect(container.textContent).toContain('Este instructor todavía no subió certificados.');
    cleanup();
  });
});
