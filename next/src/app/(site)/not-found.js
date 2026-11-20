import NotFoundView from 'src/sections/error/not-found-view';

// ----------------------------------------------------------------------

export const metadata = {
  title: 'Page not found | RENTS.ma',
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return <NotFoundView />;
}
