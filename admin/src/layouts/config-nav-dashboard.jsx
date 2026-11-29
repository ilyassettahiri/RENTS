import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/config-global';

import { Label } from 'src/components/label';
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
        title: 'Listings',
        path: paths.dashboard.listings,
        icon: ICONS.product,
      },
      {
        title: 'Bookings',
        path: paths.dashboard.bookings,
        icon: ICONS.order,
      },
      {
        title: 'Payments',
        path: paths.dashboard.payments,
        icon: ICONS.invoice,
      },

      {
        title: 'Reviews',
        path: paths.dashboard.reviews,
        icon: ICONS.label,
      },
      {
        title: 'Reports',
        path: paths.dashboard.reports,
        icon: ICONS.disabled,
      },
      {
        // Sellers (store accounts) and customers apart
        title: 'Accounts',
        path: paths.dashboard.sellers,
        icon: ICONS.user,
        children: [
          { title: 'Sellers', path: paths.dashboard.sellers },
          { title: 'Customers', path: paths.dashboard.customers },
        ],
      },
      {
        title: 'Blog',
        path: paths.dashboard.articles,
        icon: ICONS.blog,
        children: [
          { title: 'Articles', path: paths.dashboard.articles },
          { title: 'New article', path: paths.dashboard.articleNew },
          { title: 'Blog setup', path: paths.dashboard.blogSetup },
        ],
      },
      {
        title: 'Activity',
        path: paths.dashboard.activity,
        icon: ICONS.label,
      },
      {
        title: 'Settings',
        path: paths.dashboard.settings,
        icon: ICONS.parameter,
      },
    ],
  },
];

// Menu with live counts: companies waiting for review, payments to confirm and open reports
// show as a badge on their menu item.
export function navDataWithCounts({ pendingCompanies = 0, pendingReceipts = 0, openReports = 0 } = {}) {
  const counts = {
    [paths.dashboard.companies]: { n: pendingCompanies, color: 'warning' },
    [paths.dashboard.payments]: { n: pendingReceipts, color: 'warning' },
    [paths.dashboard.reports]: { n: openReports, color: 'error' },
  };
  if (!Object.values(counts).some((c) => c.n)) return navData;
  return navData.map((section) => ({
    ...section,
    items: section.items.map((item) => {
      const c = counts[item.path];
      return c?.n ? { ...item, info: <Label color={c.color}>{c.n}</Label> } : item;
    }),
  }));
}
