import NotFoundView from 'src/sections/error/not-found-view';

// ----------------------------------------------------------------------

export const metadata = {
  title: 'Page introuvable | RENTS.ma',
  // one clear robots tag (the layout's "index, follow" was printed next to Next.js's "noindex")
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return <NotFoundView />;
}
