import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import NavSectionVertical from '../vertical';

jest.mock('../../../hooks/useLocales', () => () => ({
  translate: (key) => key,
}));

global.IS_REACT_ACT_ENVIRONMENT = true;

const NAV_CONFIG = [
  {
    items: [
      { title: 'today', path: '/dashboard/admin/today' },
      {
        title: 'usuarios',
        path: '/dashboard/admin/review',
        children: [
          { title: 'review teachers', path: '/dashboard/admin/review' },
          { title: 'review clients', path: '/dashboard/admin/clients' },
        ],
      },
      {
        title: 'reservas',
        path: '/dashboard/admin/bookings',
        children: [
          { title: 'lesson bookings', path: '/dashboard/admin/bookings' },
          { title: 'equipment bookings', path: '/dashboard/admin/bookings/equipos' },
        ],
      },
    ],
  },
];

function textExists(container, text) {
  return Array.from(container.querySelectorAll('*')).some((node) => node.textContent === text);
}

function clickByText(container, text) {
  const target = Array.from(container.querySelectorAll('*')).find((node) => node.textContent === text);
  if (!target) {
    throw new Error(`Could not find "${text}"`);
  }
  target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

async function waitForCollapse() {
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 400);
    });
  });
}

describe('NavSectionVertical accordion', () => {
  let container;
  let root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  function renderNav(pathname = '/dashboard/admin/today') {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={[pathname]}>
          <NavSectionVertical navConfig={NAV_CONFIG} />
        </MemoryRouter>
      );
    });
  }

  it('opens only one parent section at a time', async () => {
    renderNav();

    act(() => {
      clickByText(container, 'menu.reservas');
    });
    await waitForCollapse();
    expect(textExists(container, 'menu.lesson bookings')).toBe(true);
    expect(textExists(container, 'menu.review clients')).toBe(false);

    act(() => {
      clickByText(container, 'menu.usuarios');
    });
    await waitForCollapse();
    expect(textExists(container, 'menu.review clients')).toBe(true);
    expect(textExists(container, 'menu.lesson bookings')).toBe(false);
  });

  it('opens the parent of the current route and closes it when another parent opens', async () => {
    renderNav('/dashboard/admin/bookings');
    await waitForCollapse();

    expect(textExists(container, 'menu.lesson bookings')).toBe(true);

    act(() => {
      clickByText(container, 'menu.usuarios');
    });
    await waitForCollapse();
    expect(textExists(container, 'menu.review teachers')).toBe(true);
    expect(textExists(container, 'menu.lesson bookings')).toBe(false);
  });
});
