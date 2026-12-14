import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <section
      id="home"
      className="page-section w-full flex-grow flex flex-col items-center justify-center px-4 sm:px-6 text-center max-w-5xl mx-auto pt-6 pb-12 sm:pt-8 sm:pb-24 animate-fade-in"
    >
      <div className="badge-container">
        <div className="trust-badge">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
          </svg>
          <span>ATS-Friendly</span>
        </div>
        <div className="trust-badge">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <span>Instant Results</span>
        </div>
        <div className="trust-badge">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>AI-Powered Analysis</span>
        </div>
      </div>

      <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-[6.5rem] font-extrabold tracking-tight text-dark dark:text-white mb-6 leading-[1.1]">
        <span className="gradient-text">Resume</span> Optimizer
      </h1>
      <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed font-medium">
        Tailor your resume to any tech job description to pass Applicant Tracking Systems and land more interviews.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mt-2 justify-center">
        <Link
          to="/analyze"
          className="btn-custom btn-fill btn-primary w-full sm:w-64 h-14 rounded-lg text-sm font-bold uppercase tracking-wider"
        >
          <span>Optimize Now</span>
        </Link>
        <Link
          to="/how-it-works"
          className="btn-custom btn-swap btn-secondary w-full sm:w-64 h-14 rounded-lg text-sm font-bold uppercase tracking-wider"
        >
          <span>See How It Works</span>
          <span>See Steps</span>
        </Link>
      </div>
    </section>
  );
}
