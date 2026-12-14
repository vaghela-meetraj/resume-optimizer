import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { isSafeHttpUrl } from '../api';

export default function Results({ analysisState }) {
  const result = analysisState?.result;
  const targetRole = analysisState?.targetRole || 'Your Target Job';

  const rawScore = String(result?.['JD Match'] ?? '0').replace(/[^0-9]/g, '');
  const matchScore = Math.min(parseInt(rawScore, 10) || 0, 100);
  const targetOffset = 283 - 283 * (matchScore / 100);

  const [dashOffset, setDashOffset] = useState(283);

  useEffect(() => {
    setDashOffset(283);
    const timer = window.setTimeout(() => {
      setDashOffset(targetOffset);
    }, 100);
    return () => window.clearTimeout(timer);
  }, [targetOffset, result]);

  if (!result) {
    return <Navigate to="/analyze" replace />;
  }

  const matchedSkills = result.MatchedSkills || [];
  const missingSkills = result.MissingSkills || [];
  const roadmap = result.Roadmap || [];
  const projects = result.ProjectIdeas || [];
  const noSkillsDetected = matchedSkills.length === 0 && missingSkills.length === 0;

  return (
    <section
      id="results"
      className="page-section w-full flex-grow flex flex-col pt-6 sm:pt-10 pb-12 px-4 sm:px-6 animate-fade-in"
    >
      <div className="max-w-5xl mx-auto w-full">
        <div className="mb-8 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-dark dark:text-white mb-1">
              Match Report
            </h2>
            <p className="text-gray-600 dark:text-gray-400 font-medium text-sm">
              Target Role:{' '}
              <span className="text-dark dark:text-gray-200 font-bold">{targetRole}</span>
            </p>
          </div>
          <div className="flex justify-center md:justify-end">
            <Link
              to="/analyze"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-dark dark:text-white hover:border-primary hover:text-primary dark:hover:border-primary transition-colors"
            >
              Analyze Another
            </Link>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-[#111]/80 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-[#222] p-5 md:p-6 mb-6 flex flex-col md:flex-row items-center gap-6 md:gap-8 shadow-sm hover:shadow-lg transition-shadow">
          <div className="relative w-28 h-28 md:w-32 md:h-32 flex-shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-gray-200 dark:text-gray-800"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-primary transition-all duration-1000 ease-out"
                strokeDasharray="283"
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-dark dark:text-white">{matchScore}%</span>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">
                Match
              </span>
            </div>
          </div>

          <div className="text-center md:text-left">
            <h3 className="text-xl font-bold text-dark dark:text-white mb-2">Analysis Complete</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm mb-2">
              Based on the provided job description and your resume, here are the skills you successfully hit and the areas where the ATS might filter you out. Build the recommended guide projects below to bridge the gap.
            </p>
            {noSkillsDetected && (
              <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                No recognized technical skills were found in this job description - try including specific programming languages, frameworks, or tools.
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <div className="bg-white dark:bg-[#111]/40 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-[#333] p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-[#222] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600 dark:text-green-400 flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="text-lg font-bold text-dark dark:text-white">Matched Skills</h4>
              </div>
              <span className="text-[10px] font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full whitespace-nowrap">
                {matchedSkills.length} Found
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {matchedSkills.length > 0 ? (
                matchedSkills.map((skill) => (
                  <span key={skill} className="skill-badge matched">
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-sm text-gray-500">No explicit matched skills found.</span>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#111]/40 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-[#333] p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-[#222] pb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 dark:text-orange-400 flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <h4 className="text-lg font-bold text-dark dark:text-white">Missing Skills</h4>
              </div>
              <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-full whitespace-nowrap">
                {missingSkills.length} Needed
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {missingSkills.length > 0 ? (
                missingSkills.map((skill) => (
                  <span key={skill} className="skill-badge missing">
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-[10px] text-green-500 font-bold">
                  You hit all the major keywords!
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Roadmap Section */}
        <div className="mb-8">
          <div className="mb-4 text-center md:text-left flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-dark dark:text-white">
                Prioritized Learning Roadmap
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Prerequisites are ordered first using topological dependency sorting.
              </p>
            </div>
            <span className="text-[10px] font-bold text-primary bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-full">
              {roadmap.length} Steps
            </span>
          </div>
          <div className="space-y-3">
            {roadmap.length > 0 ? (
              roadmap.map((item) => {
                const safeLinks = (item.links || []).filter((l) => isSafeHttpUrl(l?.url));
                return (
                  <div
                    key={`${item.rank}-${item.skill}`}
                    className="p-4 rounded-xl border border-gray-200 dark:border-[#333] bg-white/60 dark:bg-[#111]/40 transition-all hover:border-primary/50"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        {item.rank}
                      </div>
                      <div className="flex-grow min-w-0">
                        <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                          <h4 className="text-base font-bold text-dark dark:text-white">
                            {item.skill}
                          </h4>
                        </div>
                        <p className="text-[13px] text-gray-600 dark:text-gray-400 leading-relaxed">
                          {item.why}
                        </p>
                        {item.prerequisites && item.prerequisites.length > 0 && (
                          <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                            <span className="font-semibold text-gray-600 dark:text-gray-300">
                              Prerequisites:
                            </span>{' '}
                            {item.prerequisites.join(', ')}
                          </div>
                        )}
                        {safeLinks.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                            {safeLinks.map((l) => (
                              <a
                                key={l.url}
                                href={l.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-semibold bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded"
                              >
                                <span>{l.title}</span>
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                  />
                                </svg>
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-gray-500">
                {noSkillsDetected
                  ? 'No recognized technical skills were found in this job description.'
                  : 'No missing skills detected for a roadmap!'}
              </p>
            )}
          </div>
        </div>

        {/* Project Ideas Section */}
        <div>
          <div className="mb-4 text-center md:text-left">
            <h3 className="text-xl font-bold text-dark dark:text-white">Level Up: Project Ideas</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.length > 0 ? (
              projects.map((proj, index) => {
                const projectName = proj.ProjectName || proj.ProjectTitle || 'Recommended Project';
                const projectSkills = proj.SkillsPracticed || proj.KeySkills || [];
                const matchedLower = matchedSkills.map((s) => String(s).toLowerCase());

                const processedSkills = projectSkills
                  .map((skill) => ({
                    name: skill,
                    isMatched: matchedLower.includes(String(skill).toLowerCase()),
                  }))
                  .sort((a, b) => (a.isMatched === b.isMatched ? 0 : a.isMatched ? -1 : 1));

                return (
                  <div
                    key={`${projectName}-${index}`}
                    className="p-5 rounded-xl border border-gray-200 dark:border-[#333] bg-white/60 dark:bg-[#111]/40 transition-colors group hover:shadow-lg hover:-translate-y-1 duration-300"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/20 text-primary rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d={
                              index % 2 === 0
                                ? 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10'
                                : 'M13 10V3L4 14h7v7l9-11h-7z'
                            }
                          />
                        </svg>
                      </div>
                    </div>
                    <h4 className="text-base font-bold text-dark dark:text-white mb-1.5 group-hover:text-primary transition-colors">
                      {projectName}
                    </h4>
                    <p className="text-[12px] text-gray-600 dark:text-gray-400 mb-3">
                      {proj.Description || 'Build this project to learn the target skills.'}
                    </p>
                    <div className="pt-3 border-t border-gray-100 dark:border-[#222]">
                      <span className="text-[10px] text-gray-500 block mb-1.5 font-semibold uppercase">
                        Tech Stack:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {processedSkills.map((item) => (
                          <span
                            key={item.name}
                            className={`text-[10px] px-2 py-1 rounded font-medium ${
                              item.isMatched
                                ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                                : 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400'
                            }`}
                          >
                            {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-gray-500 md:col-span-2">
                {noSkillsDetected
                  ? 'No recognized technical skills were found in this job description, so no project ideas were generated.'
                  : 'No additional projects required. Apply now!'}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
