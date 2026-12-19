import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import AdminGroupLessonResortTableRow from '../AdminGroupLessonResortTableRow';
import AdminGroupLessonResortTableCard from '../AdminGroupLessonResortTableCard';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('../../../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

const theme = createTheme();

const row = {
  id: 12,
  resort: 'CERRO_CATEDRAL',
  resortDisplayName: 'Cerro Catedral',
  title: 'Clase grupal adultos',
  description: 'Oferta de mañana con mucha nieve y un texto largo para truncar',
  skiLevel: 'intermedio',
  minAge: 8,
  minDays: 2,
  includesGear: true,
  startTime: '09:00:00',
  endTime: '12:00:00',
  price: 80000,
  currency: 'ARS',
  indexPosition: 1,
};

function renderNode(node) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<ThemeProvider theme={theme}>{node}</ThemeProvider>);
  });
  return {
    container,
    unmount() {
      act(() => root.unmount());
      container.remove();
    },
  };
}

describe('AdminGroupLessonResortTableRow', () => {
  it('shows the combined offer, price, and conditions columns', () => {
    const view = renderNode(
      <Table>
        <TableBody>
          <AdminGroupLessonResortTableRow row={row} onEditRow={() => {}} onDeleteRow={() => {}} />
        </TableBody>
      </Table>
    );

    expect(view.container.textContent).toContain('Clase grupal adultos');
    expect(view.container.textContent).toContain('Cerro Catedral');
    expect(view.container.textContent).toContain('#12 · orden 1');
    expect(view.container.textContent).toContain('intermedio');
    expect(view.container.textContent).toContain('Con equipo');
    expect(view.container.textContent).toContain('09:00–12:00');
    expect(view.container.querySelectorAll('td')).toHaveLength(4);

    view.unmount();
  });

  it('opens the product from the row and delete from the actions menu', () => {
    const onEditRow = jest.fn();
    const onDeleteRow = jest.fn();
    const view = renderNode(
      <Table>
        <TableBody>
          <AdminGroupLessonResortTableRow row={row} onEditRow={onEditRow} onDeleteRow={onDeleteRow} />
        </TableBody>
      </Table>
    );

    act(() => {
      view.container.querySelector('tr').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onEditRow).toHaveBeenCalledWith(row);

    const menuButton = view.container.querySelector('button');
    act(() => {
      menuButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    const deleteItem = Array.from(document.body.querySelectorAll('[role="menuitem"]')).find((item) =>
      item.textContent.includes('Eliminar')
    );
    act(() => {
      deleteItem.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onDeleteRow).toHaveBeenCalledWith(row);

    view.unmount();
  });
});

describe('AdminGroupLessonResortTableCard', () => {
  it('renders the stacked mobile offer summary', () => {
    const view = renderNode(
      <AdminGroupLessonResortTableCard row={row} onEditRow={() => {}} onDeleteRow={() => {}} />
    );

    expect(view.container.textContent).toContain('Clase grupal adultos');
    expect(view.container.textContent).toContain('Cerro Catedral');
    expect(view.container.textContent).toContain('Con equipo');
    expect(view.container.textContent).toContain(row.description);

    view.unmount();
  });
});
