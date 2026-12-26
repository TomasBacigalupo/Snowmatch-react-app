import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import SchoolMemberTableRow from '../SchoolMemberTableRow';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => (key === 'blockLimits.overSickLimit' ? 'Enfermedad sobre el límite' : key),
  }),
}));

jest.mock('src/components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('src/components/table', () => ({
  TableMoreMenu: () => null,
}));

const theme = createTheme();
const row = {
  id: 42,
  name: 'Ana',
  lastname: 'Perez',
  email: 'ana@example.com',
  isAuthorized: true,
};

async function renderRow(overSickLimit) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <ThemeProvider theme={theme}>
        <table>
          <tbody>
            <SchoolMemberTableRow row={row} overSickLimit={overSickLimit} />
          </tbody>
        </table>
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

describe('SchoolMemberTableRow sick limit chip', () => {
  it('shows the chip when the member is over the sick limit', async () => {
    const view = await renderRow(true);
    expect(view.container.textContent).toContain('Enfermedad sobre el límite');
    view.unmount();
  });

  it('hides the chip when the member is within the sick limit', async () => {
    const view = await renderRow(false);
    expect(view.container.textContent).not.toContain('Enfermedad sobre el límite');
    view.unmount();
  });
});
