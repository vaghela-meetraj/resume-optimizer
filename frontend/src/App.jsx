import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import NotFound from './components/NotFound';
import PrivacyModal from './components/PrivacyModal';
import Analyze from './pages/Analyze';
import Features from './pages/Features';
import Home from './pages/Home';
import HowItWorks from './pages/HowItWorks';
import Results from './pages/Results';

export default function App() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('color-theme') === 'dark');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisState, setAnalysisState] = useState(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('color-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('color-theme', 'light');
    }
  }, [isDark]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Navbar
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          isAnalyzing={isAnalyzing}
        />

        <main className="relative z-10 flex-grow pt-24 flex flex-col items-center w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/features" element={<Features />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route
              path="/analyze"
              element={
                <Analyze
                  isAnalyzing={isAnalyzing}
                  setIsAnalyzing={setIsAnalyzing}
                  onAnalysisSuccess={setAnalysisState}
                  onOpenPrivacy={() => setPrivacyOpen(true)}
                />
              }
            />
            <Route path="/results" element={<Results analysisState={analysisState} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
        <Analytics />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
