import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import GearBookingDetailsDrawer from '../GearBookingDetailsDrawer';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key, vars) => (vars?.id ? `${key}:${vars.id}` : key),
  }),
}));

jest.mock('../../../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

jest.mock('../GearBookingEditModal', () => ({
  __esModule: true,
  default: () => <div>gear-edit-modal</div>,
}));

jest.mock('../GearBookingDetailContent', () => ({
  __esModule: true,
  default: ({ readOnly }) => <div>{readOnly ? 'gear-readonly' : 'gear-editable'}</div>,
}));

function renderDrawer(props = {}) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(
      <GearBookingDetailsDrawer
        open
        onClose={() => {}}
        booking={{ id: 44, type: 'GEAR_ONLY' }}
        {...props}
      />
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

describe('GearBookingDetailsDrawer readOnly', () => {
  it('hides the edit action when readOnly', () => {
    const editable = renderDrawer();
    expect(document.body.textContent).toContain('eva:edit-fill');
    expect(document.body.textContent).toContain('gear-editable');
    editable.unmount();

    const view = renderDrawer({ readOnly: true });
    expect(document.body.textContent).not.toContain('eva:edit-fill');
    expect(document.body.textContent).toContain('gear-readonly');
    view.unmount();
  });
});
