export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="page-section w-full flex-grow flex flex-col justify-center pt-6 pb-12 sm:pt-8 sm:pb-24 px-4 sm:px-6 animate-fade-in"
    >
      <div className="max-w-6xl mx-auto w-full text-center">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-dark dark:text-white mb-4">
            Three steps to your next interview
          </h2>
          <p className="text-gray-600 dark:text-gray-400 font-medium max-w-2xl mx-auto">
            Follow our simple process to analyze your profile and generate an ATS-ready resume.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10 px-2 sm:px-4">
          <div className="flex flex-col items-center">
            <div className="relative mb-6 flex justify-center items-center">
              <svg
                className="w-14 h-14 text-dark dark:text-white drop-shadow-sm"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
              >
                <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" />
                <path d="M4 10h16M10 4v16" />
              </svg>
              <svg
                className="absolute -bottom-2 -right-4 w-5 h-5 text-primary animate-pulse"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-dark dark:text-white mb-2">Upload Profile</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm px-2 md:px-4 leading-relaxed">
              Upload your resume (PDF or DOCX) or paste your text, and we&apos;ll extract your technical skills.
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="relative mb-6 flex justify-center items-center">
              <svg
                className="w-14 h-14 text-dark dark:text-white drop-shadow-sm"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
              >
                <circle cx="6" cy="6" r="3" />
                <circle cx="18" cy="18" r="3" />
                <circle cx="6" cy="18" r="3" />
                <path d="M9 6h6a3 3 0 013 3v6" />
                <path d="M6 9v6" />
              </svg>
              <div className="absolute top-0 -right-2 w-2.5 h-2.5 bg-primary rounded-sm transform rotate-45 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-dark dark:text-white mb-2">Target Job</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm px-2 md:px-4 leading-relaxed">
              Paste the job description. Our NLP engine scores the skill gaps between your resume and the role requirements.
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="relative mb-6 flex justify-center items-center">
              <svg
                className="w-14 h-14 text-dark dark:text-white drop-shadow-sm"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v2M12 19v2M3 12H1M23 12h-2"
                />
              </svg>
              <div className="absolute -top-1 -right-3 w-3 h-3 bg-primary rounded-full animate-bounce" />
            </div>
            <h3 className="text-xl font-bold text-dark dark:text-white mb-2">Level Up</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm px-2 md:px-4 leading-relaxed">
              Follow the prioritized learning roadmap and custom project guides to bridge the gap effortlessly.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
