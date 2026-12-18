// routes
import { PATH_DASHBOARD, PATH_GUEST } from '../../../routes/paths';
// components
import Label from '../../../components/Label';
import NAV_ICONS from './navIcons';

// ----------------------------------------------------------------------

const ICONS = NAV_ICONS;

const navConfigSchool = [
    // GENERAL
    // ----------------------------------------------------------------------
    {
        subheader: 'general',
        items: [
            { title: 'overview', path: PATH_DASHBOARD.general.app, icon: ICONS.dashboard },
            { title: 'videoCoach', path: PATH_DASHBOARD.videoCoach, icon: ICONS.videoCoach }
      // { title: 'e-commerce', path: PATH_DASHBOARD.general.ecommerce, icon: ICONS.ecommerce },
            // { title: 'analytics', path: PATH_DASHBOARD.general.analytics, icon: ICONS.analytics },
            // { title: 'banking', path: PATH_DASHBOARD.general.banking, icon: ICONS.banking },
            // { title: 'booking', path: PATH_DASHBOARD.general.booking, icon: ICONS.booking },
        ],
    },

    // MANAGEMENT
    // ----------------------------------------------------------------------
    {
        subheader: 'management',
        items: [
            // USER
            {
                title: 'user',
                path: PATH_DASHBOARD.user.root,
                icon: ICONS.user,
                children: [
                    { title: 'profile', path: PATH_DASHBOARD.user.profile },
                    // { title: 'cards', path: PATH_DASHBOARD.user.cards },
                    // { title: 'edit', path: PATH_DASHBOARD.user.demoEdit },
                    { title: 'account', path: PATH_DASHBOARD.user.account },
                    { title: 'reviews', path: PATH_DASHBOARD.user.reviews },
                    { title: 'lessons', path: PATH_DASHBOARD.user.lessons },

                ],
            },

            // E-COMMERCE

        ],
    },

    // APP
    // ----------------------------------------------------------------------
    {
        subheader: 'snowMatch',
        items: [
            // ADMIN
            // {
            //   title: 'admin',
            //   path: PATH_DASHBOARD.admin.root,
            //   icon: ICONS.user,
            //   children: [
            //     { title: 'review teachers', path: PATH_DASHBOARD.admin.review },
            //     // { title: 'cards', path: PATH_DASHBOARD.user.cards },
            //     // { title: 'clients', path: PATH_DASHBOARD.user.list },
            //     // { title: 'new client', path: PATH_DASHBOARD.user.new },
            //     // { title: 'edit', path: PATH_DASHBOARD.user.demoEdit },
            //     // { title: 'account', path: PATH_DASHBOARD.user.account },
            //   ],
            // },
            {
                title: 'match',
                path: PATH_DASHBOARD.eCommerce.root,
                icon: ICONS.match,
                children: [
                    { title: 'School PROs', path: PATH_DASHBOARD.eCommerce.shopSchool },
                    { title: 'Independent PROs', path: PATH_DASHBOARD.eCommerce.shopInd },
                    { title: 'PRO Schools', path: PATH_DASHBOARD.eCommerce.schools },
                ],
            },
            { title: 'calendar', path: PATH_DASHBOARD.calendar, icon: ICONS.calendar },
            {
                title: 'school',
                path: PATH_DASHBOARD.school.root,
                icon: ICONS.school,
                children: [
                    { title: 'clients', path: PATH_DASHBOARD.school.list },
                    {
                        title: 'kanban', path: PATH_DASHBOARD.kanban, children: [
                            { title: 'currentWeek', path: PATH_DASHBOARD.kanban, },
                        ]
                    },

                    {
                        title: 'group', path: '', children: [
                            { title: 'group', path: PATH_DASHBOARD.eCommerce.viewProducts, },
                            { title: 'newGroup', path: PATH_DASHBOARD.eCommerce.newProduct, },
                        ]
                    },
                    {
                        title: 'private', path: PATH_DASHBOARD.eCommerce.newProduct, children: [
                            { title: 'halfDay', path: PATH_DASHBOARD.eCommerce.PrivateProductHalf, },
                            { title: 'fullDay', path: PATH_DASHBOARD.eCommerce.PrivateProductFull, },
                        ]
                    },

                    {
                        title: 'school_teachers', path: PATH_DASHBOARD.school.teachers, children: [
                            { title: 'my_teachers', path: PATH_DASHBOARD.school.teachers, },
                            { title: 'pending_teachers', path: PATH_DASHBOARD.school.pending, },
                        ]
                    }
                ],
            },
            { title: 'discounts', path: PATH_DASHBOARD.general.discounts, icon: ICONS.discounts },
            { title: 'chat', path: PATH_DASHBOARD.chat, icon: ICONS.chat },

            // { title: 'kanban', path: PATH_DASHBOARD.kanban, icon: ICONS.kanban },
        ],
    },
];

export default navConfigSchool;