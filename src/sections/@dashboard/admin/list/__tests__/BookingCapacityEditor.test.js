import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

global.IS_REACT_ACT_ENVIRONMENT = true;
import { ThemeProvider, createTheme } from '@mui/material/styles';
import BookingCapacityEditor from '../BookingCapacityEditor';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, options = {}) => {
      const dict = {
        'adminBookings.table.capacity': 'Capacidad',
        'adminBookings.card.adults': 'Adultos',
        'adminBookings.card.children': 'Niños',
        'adminBookings.card.adultsChildren': `${options.adults} adultos, ${options.children} niños`,
        'adminBookings.drawer.namedOfHeadcount': `${options.named} de ${options.total} con datos`,
        'adminBookings.drawer.save': 'Guardar',
        'adminBookings.drawer.decreaseAdults': 'Restar adulto',
        'adminBookings.drawer.increaseAdults': 'Sumar adulto',
        'adminBookings.drawer.decreaseChildren': 'Restar niño',
        'adminBookings.drawer.increaseChildren': 'Sumar niño',
        'adminBookings.drawer.headcountBelowNamed': `La capacidad no puede ser menor que los ${options.named} alumnos con datos.`,
      };
      return dict[key] || options.defaultValue || key;
    },
  }),
}));

jest.mock('../../../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

const theme = createTheme();

function renderEditor(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const onSave = props.onSave || jest.fn();
  act(() => {
    root.render(
      <ThemeProvider theme={theme}>
        <BookingCapacityEditor
          adults={2}
          childrenCount={1}
          namedCount={1}
          saving={false}
          onSave={onSave}
          {...props}
        />
      </ThemeProvider>
    );
  });
  return {
    container,
    onSave,
    cleanup: () => {
      act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

function click(container, label) {
  const button = Array.from(container.querySelectorAll('button')).find(
    (node) => node.getAttribute('aria-label') === label || node.textContent === label
  );
  act(() => {
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
}

describe('BookingCapacityEditor', () => {
  it('shows full Adultos and Niños labels with the current breakdown', () => {
    const { container, cleanup } = renderEditor();
    expect(container.textContent).toContain('Capacidad');
    expect(container.textContent).toContain('Adultos');
    expect(container.textContent).toContain('Niños');
    expect(container.textContent).toContain('2 adultos, 1 niños');
    expect(container.textContent).toContain('1 de 3 con datos');
    expect(container.querySelector('[aria-label="Adultos"]').value).toBe('2');
    expect(container.querySelector('[aria-label="Niños"]').value).toBe('1');
    cleanup();
  });

  it('enables Guardar after increasing adults and saves the new counts', () => {
    const { container, onSave, cleanup } = renderEditor();
    const save = Array.from(container.querySelectorAll('button')).find(
      (node) => node.textContent === 'Guardar'
    );
    expect(save.disabled).toBe(true);

    click(container, 'Sumar adulto');
    expect(container.querySelector('[aria-label="Adultos"]').value).toBe('3');
    const saveAfter = Array.from(container.querySelectorAll('button')).find(
      (node) => node.textContent === 'Guardar'
    );
    expect(saveAfter.disabled).toBe(false);

    click(container, 'Guardar');
    expect(onSave).toHaveBeenCalledWith(3, 1);
    cleanup();
  });

  it('blocks decreasing below named students', () => {
    const { container, cleanup } = renderEditor({ adults: 1, childrenCount: 0, namedCount: 1 });
    const decrement = container.querySelector('[aria-label="Restar adulto"]');
    const save = Array.from(container.querySelectorAll('button')).find(
      (node) => node.textContent === 'Guardar'
    );
    expect(decrement.disabled).toBe(true);
    expect(save.disabled).toBe(true);
    cleanup();
  });
});
