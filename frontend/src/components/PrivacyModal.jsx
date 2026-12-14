import { useEffect } from 'react';

export default function PrivacyModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-gray-200 dark:border-[#333] bg-white dark:bg-[#111] p-6 shadow-2xl text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-[#222] pb-3">
          <h3 id="privacy-modal-title" className="text-lg font-bold text-dark dark:text-white">
            Privacy & Terms
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-gray-400 hover:text-dark dark:hover:text-white p-1 rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          <p>
            <strong className="text-dark dark:text-white">In-Memory Processing:</strong> Uploaded PDF/DOCX resumes and pasted text are processed strictly in RAM and are never written to disk or stored in a database.
          </p>
          <p>
            <strong className="text-dark dark:text-white">No PII Sent to AI:</strong> Your name, phone number, email address, home address, and raw resume text are never sent to external LLM providers. Only anonymous technical skill tags and a short redacted job-description snippet are used to suggest project ideas.
          </p>
          <p>
            <strong className="text-dark dark:text-white">Browser Storage &amp; Analytics:</strong> This site saves your light/dark theme preference in <code className="text-xs px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800">localStorage</code> and uses cookie-free Vercel Web Analytics to count anonymous aggregate page visits (no cookies, no personal identifiers, and no resume content).
          </p>
          <p>
            <strong className="text-dark dark:text-white">Guidance Disclaimer:</strong> Match scores, learning roadmaps, and project ideas are career guidance tools and do not guarantee hiring or ATS outcomes.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
