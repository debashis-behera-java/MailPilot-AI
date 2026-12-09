import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="py-10 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-slate-600">
        The page you are looking for does not exist.
      </p>
      <Link to="/" className="mt-4 inline-block text-blue-700 hover:underline">
        Go to home
      </Link>
    </section>
  );
}
