import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/config-global';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name) => <SvgColor src={`${CONFIG.site.basePath}/assets/icons/navbar/${name}.svg`} />;

const ICONS = {

  blog: icon('ic-blog'),
  chat: icon('ic-chat'),

  user: icon('ic-user'),

  lock: icon('ic-lock'),
  order: icon('ic-order'),
  label: icon('ic-label'),
  blank: icon('ic-blank'),

  folder: icon('ic-folder'),
  banking: icon('ic-banking'),

  invoice: icon('ic-invoice'),
  product: icon('ic-product'),

  disabled: icon('ic-disabled'),
  external: icon('ic-external'),
  menuItem: icon('ic-menu-item'),


  dashboard: icon('ic-dashboard'),
  parameter: icon('ic-parameter'),
};

// ----------------------------------------------------------------------

// Only pages connected to the real rents.ma API. The template's demo pages (banking, chat,
// invoices, demo details/edit screens...) are left out; more pages come step by step
// (companies, bookings, reviews...).
export const navData = [
  {
    subheader: 'Overview',
    items: [{ title: 'Dashboard', path: paths.dashboard.root, icon: ICONS.dashboard }],
  },
  {
    subheader: 'Management',
    items: [
      {
        title: 'Companies',
        path: paths.dashboard.companies,
        icon: ICONS.product,
      },
      {
        title: 'Users',
        path: paths.dashboard.user.list,
        icon: ICONS.user,
      },
      {
        title: 'Blog',
        path: paths.dashboard.post.root,
        icon: ICONS.blog,
        children: [
          { title: 'Articles', path: paths.dashboard.post.root },
          { title: 'New article', path: paths.dashboard.post.new },
        ],
      },
    ],
  },
];
