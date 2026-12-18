// routes
import { PATH_DASHBOARD, PATH_GUEST } from '../../../routes/paths';
// components
import Label from '../../../components/Label';
import NAV_ICONS from './navIcons';
// ----------------------------------------------------------------------

const ICONS = NAV_ICONS;

const navConfigGuestCatedral = [

  // MANAGEMENT
  // ----------------------------------------------------------------------


  // APP
  // ----------------------------------------------------------------------
  {
    //subheader: 'snowMatch',
    items: [
      {
        title: 'match',
        path: PATH_GUEST.root,
        icon: ICONS.match,
        path: PATH_GUEST.independent
        // { title: 'Schools', path: PATH_GUEST.schools },
        ,
      },
      { title: 'protips', path: "/noticias", icon: ICONS.protips },
      { title: 'videoCoach', path: PATH_GUEST.videoCoach, icon: ICONS.videoCoach },
      { title: 'rent', path: PATH_GUEST.calculate, icon: ICONS.rental },
      { title: 'contact', path: "https://blog.snowmatch.pro/soporte/preguntas-frecuentes-faq/", icon: ICONS.contactSupport },
      { title: 'help', path: "https://blog.snowmatch.pro/soporte/", icon: ICONS.help },

      { title: 'chat', path: PATH_GUEST.chat, icon: ICONS.chat },

      // { title: 'kanban', path: PATH_DASHBOARD.kanban, icon: ICONS.kanban },
    ],
  },
];

export default navConfigGuestCatedral;
