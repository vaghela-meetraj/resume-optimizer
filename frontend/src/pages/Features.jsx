export default function Features() {
  return (
    <section
      id="features"
      className="page-section w-full flex-grow flex flex-col justify-center pt-6 pb-12 sm:pt-8 sm:pb-24 px-4 sm:px-6 animate-fade-in"
    >
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-8 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-dark dark:text-white mb-4">
            Built for the modern job hunt
          </h2>
          <p className="text-gray-600 dark:text-gray-400 font-medium max-w-2xl mx-auto">
            Everything you need to turn a generic resume into
            <br className="hidden sm:block" /> a perfect match for the role.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          <div className="p-6 md:p-8 rounded-xl border border-gray-200 dark:border-[#333] bg-white/60 dark:bg-[#111]/60 backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-primary/50 dark:hover:border-primary/50">
            <div className="w-12 h-12 bg-blue-50 dark:bg-[#1e293b] text-primary rounded-lg flex items-center justify-center mb-6">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-dark dark:text-white mb-3">ATS Match Scoring</h3>
            <p className="text-gray-700 dark:text-gray-400 text-sm leading-relaxed">
              Paste your target job description and instantly see a match percentage. We highlight your matched and missing technical skills.
            </p>
          </div>

          <div className="p-6 md:p-8 rounded-xl border border-gray-200 dark:border-[#333] bg-white/60 dark:bg-[#111]/60 backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-primary/50 dark:hover:border-primary/50">
            <div className="w-12 h-12 bg-blue-50 dark:bg-[#1e293b] text-primary rounded-lg flex items-center justify-center mb-6">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-dark dark:text-white mb-3">Skill & Project Guide</h3>
            <p className="text-gray-700 dark:text-gray-400 text-sm leading-relaxed">
              Identify skill gaps and receive custom project guides designed to build those specific skills for your resume.
            </p>
          </div>

          <div className="p-6 md:p-8 rounded-xl border border-gray-200 dark:border-[#333] bg-white/60 dark:bg-[#111]/60 backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-primary/50 dark:hover:border-primary/50">
            <div className="w-12 h-12 bg-blue-50 dark:bg-[#1e293b] text-primary rounded-lg flex items-center justify-center mb-6">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-dark dark:text-white mb-3">Actionable Insights</h3>
            <p className="text-gray-700 dark:text-gray-400 text-sm leading-relaxed">
              Discover missing technical keywords and follow a prerequisite-ordered learning roadmap to close your skill gaps.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
