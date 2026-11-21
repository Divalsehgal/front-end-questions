import { notFound } from 'next/navigation';

// Paths no route matches: render [locale]/not-found inside the app layout.
export default function CatchAll() {
  notFound();
}
