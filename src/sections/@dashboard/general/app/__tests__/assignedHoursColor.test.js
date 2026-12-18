import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import palette from '../../../../../theme/palette';
import MemberLessonHoursKPICards from '../MemberLessonHoursKPICards';
import { getLessonHoursSeriesColors } from '../memberLessonHoursUtils';

global.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => {
      const dict = {
        'generalApp.memberLessonHours.kpi.total': 'Total horas',
        'generalApp.memberLessonHours.kpi.assigned': 'Asignadas',
        'generalApp.memberLessonHours.kpi.required': 'Referidas',
        'generalApp.memberLessonHours.kpi.teachers': 'Profesores',
        'generalApp.memberLessonHours.kpi.totalTooltip': 'Total',
        'generalApp.memberLessonHours.kpi.assignedTooltip': 'Asignadas',
        'generalApp.memberLessonHours.kpi.requiredTooltip': 'Referidas',
        'generalApp.memberLessonHours.kpi.teachersTooltip': 'Profesores',
      };
      return dict[key] || key;
    },
  }),
}));

jest.mock('../../../../../components/Iconify', () => ({
  __esModule: true,
  default: ({ icon }) => <span>{icon}</span>,
}));

describe('getLessonHoursSeriesColors', () => {
  it('uses black for assigned hours and snowmatch blue for referred hours', () => {
    const theme = { palette: palette.light };
    expect(getLessonHoursSeriesColors(theme)).toEqual({
      assigned: palette.light.primary.main,
      required: '#3399FF',
    });
  });
});

describe('MemberLessonHoursKPICards', () => {
  it('renders assigned hours in black', () => {
    const theme = createTheme({ palette: palette.light });
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        <ThemeProvider theme={theme}>
          <MemberLessonHoursKPICards
            totals={{ total: 10, assigned: 7.5, required: 2.5, teachers: 3 }}
            period="Toda la temporada"
          />
        </ThemeProvider>
      );
    });

    const assignedCard = Array.from(container.querySelectorAll('.MuiCard-root')).find((card) =>
      card.textContent.includes('Asignadas')
    );
    const assignedValue = assignedCard.querySelector('h5');

    expect(assignedValue.textContent).toBe('7.5h');
    expect(window.getComputedStyle(assignedValue).color).toBe('rgb(0, 0, 0)');

    const referredCard = Array.from(container.querySelectorAll('.MuiCard-root')).find((card) =>
      card.textContent.includes('Referidas')
    );
    const referredValue = referredCard.querySelector('h5');
    expect(referredValue.textContent).toBe('2.5h');
    expect(window.getComputedStyle(referredValue).color).toBe('rgb(51, 153, 255)');

    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('uses one compact icon tile per card', () => {
    const theme = createTheme({ palette: palette.light });
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        <ThemeProvider theme={theme}>
          <MemberLessonHoursKPICards
            totals={{ total: 10, assigned: 7.5, required: 2.5, teachers: 3 }}
            period="Toda la temporada"
          />
        </ThemeProvider>
      );
    });

    const cards = Array.from(container.querySelectorAll('.MuiCard-root'));
    const iconNames = [
      'eva:clock-fill',
      'eva:checkmark-circle-2-fill',
      'eva:people-fill',
      'eva:person-fill',
    ];

    expect(cards).toHaveLength(4);
    cards.forEach((card, index) => {
      const icons = Array.from(card.querySelectorAll('span')).filter(
        (node) => node.textContent === iconNames[index]
      );
      expect(icons).toHaveLength(1);
    });

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
