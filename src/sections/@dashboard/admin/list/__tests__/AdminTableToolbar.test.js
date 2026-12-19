import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import AdminTableToolbar from '../AdminTableToolbar';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, opts) => {
      const dict = {
        'adminReview.filters.resort': 'Resort',
        'adminReview.filters.allResorts': 'Todos los resorts',
        'adminClients.filters.resortChip': 'Montaña: {{resort}}',
        'adminReview.searchByNamePlaceholder': 'Buscar por nombre',
        'adminClients.filters.contact': 'Contacto',
        'adminClients.filters.allContact': 'Todos',
        'adminClients.filters.contacted': 'Contactados',
        'adminClients.filters.notContacted': 'No contactados',
        'adminClients.filters.bookings': 'Reservas',
        'adminClients.filters.allBookings': 'Todas',
        'adminClients.filters.withBooking': 'Con reserva',
        'adminClients.filters.withoutBooking': 'Sin reserva',
        'adminClients.filters.clearResort': 'Limpiar',
      };
      const template = dict[key] || key;
      if (!opts || typeof opts !== 'object') return template;
      return Object.entries(opts).reduce(
        (text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)),
        template
      );
    },
  }),
}));

jest.mock('../../../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

const theme = createTheme();

function renderClientsToolbar(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <AdminTableToolbar
          filterName=""
          filterResort=""
          onFilterName={() => {}}
          onFilterResort={() => {}}
          showRole={false}
          showLevel={false}
          showMountain={false}
          showTeacherId={false}
          showMonth={false}
          showStudentId={false}
          showSearchAdmin={false}
          showResort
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

function openResortMenu(container) {
  const select = container.querySelector('[role="combobox"]');
  act(() => {
    select.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
  });
  return Array.from(document.querySelectorAll('[role="option"]'));
}

describe('AdminTableToolbar resort filter', () => {
  afterEach(() => {
    document.querySelectorAll('[role="listbox"]').forEach((node) => node.remove());
  });

  it('shows one all-resorts option and no blank menu items on the clients toolbar', () => {
    const { container, cleanup } = renderClientsToolbar();

    expect(container.querySelector('[role="combobox"]').textContent).toContain('Todos los resorts');
    expect(container.textContent).toContain('Resort');

    const options = openResortMenu(container);
    const labels = options.map((option) => option.textContent.trim());

    expect(labels[0]).toBe('Todos los resorts');
    expect(labels.filter((label) => label === 'Todos los resorts')).toHaveLength(1);
    expect(labels.every((label) => label.length > 0)).toBe(true);
    expect(labels).toEqual(expect.arrayContaining(['Cerro Catedral', 'Chapelco', 'El Colorado']));

    cleanup();
  });

  it('pads the selected resort chip to the same inset as the filter boxes', () => {
    const { container, cleanup } = renderClientsToolbar({ filterResort: 'CERRO_CATEDRAL' });
    const chip = container.querySelector('.MuiChip-root');
    expect(chip).toBeTruthy();
    expect(chip.textContent).toContain('Cerro Catedral');

    const chipRow = chip.parentElement;
    const filterRow = container.querySelector('.MuiChip-root')
      ? chipRow.previousElementSibling
      : null;
    expect(getComputedStyle(chipRow).paddingLeft).toBe('24px');
    expect(getComputedStyle(chipRow).paddingRight).toBe('24px');
    expect(getComputedStyle(chipRow).paddingBottom).toBe('16px');
    if (filterRow) {
      expect(getComputedStyle(filterRow).paddingLeft).toBe(getComputedStyle(chipRow).paddingLeft);
    }

    cleanup();
  });
});

describe('AdminTableToolbar client filters', () => {
  afterEach(() => {
    document.querySelectorAll('[role="listbox"]').forEach((node) => node.remove());
  });

  it('shows contacted and booking selects on the clients toolbar', () => {
    const { container, cleanup } = renderClientsToolbar({
      showClientFilters: true,
      filterContacted: '',
      filterHasBooking: '',
      onFilterContacted: () => {},
      onFilterHasBooking: () => {},
    });

    expect(container.textContent).toContain('Contacto');
    expect(container.textContent).toContain('Reservas');

    const selects = Array.from(container.querySelectorAll('[role="combobox"]'));
    expect(selects).toHaveLength(3);

    act(() => {
      selects[1].dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    const contactLabels = Array.from(document.querySelectorAll('[role="option"]')).map((option) =>
      option.textContent.trim()
    );
    expect(contactLabels).toEqual(['Todos', 'Contactados', 'No contactados']);
    document.querySelectorAll('[role="listbox"]').forEach((node) => node.remove());

    act(() => {
      selects[2].dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    const bookingLabels = Array.from(document.querySelectorAll('[role="option"]')).map((option) =>
      option.textContent.trim()
    );
    expect(bookingLabels).toEqual(['Todas', 'Con reserva', 'Sin reserva']);

    cleanup();
  });

  it('hides contacted and booking selects unless showClientFilters is set', () => {
    const { container, cleanup } = renderClientsToolbar();
    expect(container.textContent).not.toContain('Contacto');
    expect(container.querySelectorAll('[role="combobox"]')).toHaveLength(1);
    cleanup();
  });
});
