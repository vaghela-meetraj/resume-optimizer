import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="page-section w-full flex-grow flex flex-col items-center justify-center px-6 text-center max-w-5xl mx-auto pt-8 pb-24 animate-fade-in">
      <span className="text-xs font-bold uppercase tracking-widest text-primary bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-full mb-4">
        404 Error
      </span>
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-dark dark:text-white mb-4">
        Page not found
      </h1>
      <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mb-8 max-w-md">
        The page you are looking for does not exist or may have moved.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          to="/"
          className="btn-custom btn-fill btn-primary w-52 h-12 rounded-lg text-xs font-bold uppercase tracking-wider"
        >
          <span>Back Home</span>
        </Link>
        <Link
          to="/analyze"
          className="btn-custom btn-swap btn-secondary w-52 h-12 rounded-lg text-xs font-bold uppercase tracking-wider"
        >
          <span>Analyze Resume</span>
          <span>Start Now</span>
        </Link>
      </div>
    </section>
  );
}
