import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/features' },
  { label: 'How it Works', to: '/how-it-works' },
  { label: 'Analyze', to: '/analyze' },
];

export default function Navbar({ isDark, onToggleTheme, isAnalyzing }) {
  const [hidden, setHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    setHidden(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const isResultsPage = location.pathname === '/results';
      const threshold = isResultsPage ? 40 : 60;

      if (currentScrollY > threshold && currentScrollY > lastScrollY.current) {
        setHidden(true);
        setMobileMenuOpen(false);
      } else if (currentScrollY < lastScrollY.current || currentScrollY <= 30) {
        setHidden(false);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  const handleNavClick = (e) => {
    if (isAnalyzing) {
      e.preventDefault();
      return;
    }
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  };

  return (
    <header
      id="main-header"
      style={{ transform: hidden ? 'translateY(-150%)' : 'translateY(0)' }}
      className="fixed top-4 w-full z-50 px-4 sm:px-6 flex flex-col items-center transition-transform duration-300 ease-in-out"
    >
      <nav className="flex items-center justify-between bg-white/80 dark:bg-black/80 backdrop-blur-md border border-gray-200 dark:border-[#222] px-4 sm:px-6 h-16 rounded-full w-full max-w-5xl shadow-sm">
        <div className="w-1/3 flex justify-start items-center">
          <Link
            to="/"
            onClick={handleNavClick}
            className="flex items-center gap-2"
            aria-label="Resume Optimizer Home"
          >
            <img
              src="/logo-transparent.png"
              alt="Resume Optimizer Logo"
              className="h-8 md:h-10 w-auto -m-1"
            />
          </Link>
        </div>

        <div className="w-1/3 hidden lg:flex justify-center items-center space-x-8 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest whitespace-nowrap">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={handleNavClick}
                className={`hover:text-dark dark:hover:text-primary transition-colors whitespace-nowrap ${
                  isActive ? 'text-dark dark:text-white' : ''
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="w-1/3 flex justify-end items-center gap-1">
          <button
            id="theme-toggle"
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#222] focus:outline-none rounded-lg text-sm p-2 transition-colors duration-300"
          >
            {isDark ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"
                  fillRule="evenodd"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#222] focus:outline-none rounded-lg text-sm p-2 transition-colors duration-300"
          >
            {mobileMenuOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 w-full max-w-5xl bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-md border border-gray-200 dark:border-[#222] rounded-2xl p-3 shadow-lg flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={handleNavClick}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-primary'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1a1a1a] hover:text-dark dark:hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
