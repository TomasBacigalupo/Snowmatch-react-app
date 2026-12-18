// routes
import { PATH_DASHBOARD, PATH_GUEST } from '../../../routes/paths';
// components
import Label from '../../../components/Label';
import NAV_ICONS from './navIcons';

// ----------------------------------------------------------------------

const ICONS = NAV_ICONS;

const navConfig = [
    // GENERAL
    // ----------------------------------------------------------------------
    {
        subheader: 'general',
        items: [
            { title: 'overview', path: PATH_DASHBOARD.general.app, icon: ICONS.dashboard },
            { title: 'videoCoach', path: PATH_GUEST.videoCoach, icon: ICONS.videoCoach }
      
            // { title: 'e-commerce', path: PATH_DASHBOARD.general.ecommerce, icon: ICONS.ecommerce },
            // { title: 'analytics', path: PATH_DASHBOARD.general.analytics, icon: ICONS.analytics },
            // { title: 'banking', path: PATH_DASHBOARD.general.banking, icon: ICONS.banking },
            // { title: 'booking', path: PATH_DASHBOARD.general.booking, icon: ICONS.booking },
        ],
    },

    // MANAGEMENT
    // ----------------------------------------------------------------------


    // APP
    // ----------------------------------------------------------------------
    {
        subheader: 'snowMatch',
        items: [
            {
                title: 'match',
                path: PATH_DASHBOARD.eCommerce.root,
                icon: ICONS.match,
                children: [
                    { title: 'snowmatch', path: PATH_DASHBOARD.eCommerce.shopInd },
                ],
            },
            { title: 'calendar', path: PATH_DASHBOARD.calendar, icon: ICONS.calendar },
            {
                title: 'school',
                path: PATH_DASHBOARD.school.root,
                icon: ICONS.school,
                children: [
                    { title: 'clients', path: PATH_DASHBOARD.school.list },
                    // {
                    //   title: 'kanban', path: PATH_DASHBOARD.kanban, children: [
                    //     { title: 'currentWeek', path: PATH_DASHBOARD.kanban, },
                    //   ]
                    // },
                    {
                        title: 'group', path: PATH_DASHBOARD.eCommerce.viewProducts
                    },
                    {
                        title: 'private', path: PATH_DASHBOARD.eCommerce.newProduct, children: [
                            { title: 'halfDay', path: PATH_DASHBOARD.eCommerce.PrivateProductHalf, },
                            { title: 'fullDay', path: PATH_DASHBOARD.eCommerce.PrivateProductFull, },
                        ]
                    },
                ],
            },
            { title: 'discounts', path: PATH_DASHBOARD.general.discounts, icon: ICONS.discounts },
            { title: 'chat', path: PATH_DASHBOARD.chat.root, icon: ICONS.chat },

            // { title: 'kanban', path: PATH_DASHBOARD.kanban, icon: ICONS.kanban },
        ],
    },
];

export default navConfigAdmin;
