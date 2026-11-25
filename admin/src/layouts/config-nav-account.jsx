import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------
// Account menu (top right) of the rents.ma admin: quick links to the public site and the store
// app. (The template's demo entries: Profile, Projects, Subscription, Security... went nowhere.)

export const _account = [
  {
    label: 'rents.ma (public site)',
    href: 'https://rents.ma/fr',
    icon: <Iconify icon="solar:home-angle-bold-duotone" />,
  },
  {
    label: 'Store app (accounts.rents.ma)',
    href: 'https://accounts.rents.ma',
    icon: <Iconify icon="solar:shop-bold-duotone" />,
  },
];
