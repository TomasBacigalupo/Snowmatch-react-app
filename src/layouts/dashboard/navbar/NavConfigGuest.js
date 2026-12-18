// routes
import { PATH_DASHBOARD, PATH_GUEST } from '../../../routes/paths';
// components
import Label from '../../../components/Label';
import NAV_ICONS from './navIcons';

// ----------------------------------------------------------------------

const ICONS = NAV_ICONS;

const navConfigGuest = [

  // MANAGEMENT
  // ----------------------------------------------------------------------


  // APP
  // ----------------------------------------------------------------------
  {
    subheader: 'snowMatch',
    items: [
      {
        title: 'match',
        path: PATH_GUEST.root,
        icon: ICONS.match,
        children: [
          { title: 'school_teachers', path: PATH_GUEST.school },
          { title: 'videoCoach', path: PATH_GUEST.videoCoach, icon: ICONS.videoCoach }
      
          // { title: 'Schools', path: PATH_GUEST.schools },
        ],
      },
      { title: 'protips', path: "/noticias", icon: ICONS.protips },
      { title: 'rent', path: PATH_GUEST.calculate , icon: ICONS.rental },
      { title: 'chat', path: PATH_GUEST.chat, icon: ICONS.chat },
     
      // { title: 'kanban', path: PATH_DASHBOARD.kanban, icon: ICONS.kanban },
    ],
  },
];

export default navConfigGuest;
