import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeResume, checkHealth } from '../api';
import { SAMPLE_ANALYSIS_INPUT } from '../data/sampleData';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export default function Analyze({ isAnalyzing, setIsAnalyzing, onAnalysisSuccess, onOpenPrivacy }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [targetJobTitle, setTargetJobTitle] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [inputMode, setInputMode] = useState('file'); // 'file' | 'paste'
  const [resumeFile, setResumeFile] = useState(null);
  const [pastedText, setPastedText] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [canRetry, setCanRetry] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sampleLoaded, setSampleLoaded] = useState(false);

  // Silent background health ping on Analyze tab to wake Render free tier early
  useEffect(() => {
    const controller = new AbortController();
    checkHealth(controller.signal).catch(() => {});
    return () => controller.abort();
  }, []);

  // Track elapsed time while request is running for cold-start feedback
  useEffect(() => {
    if (!isAnalyzing) {
      setElapsedSeconds(0);
      return;
    }
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isAnalyzing]);

  const validateAndSelectFile = (file) => {
    if (!file) return;
    const nameLower = file.name.toLowerCase();
    if (!nameLower.endsWith('.pdf') && !nameLower.endsWith('.docx')) {
      setErrorMsg('Only PDF and DOCX files are supported.');
      setCanRetry(false);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('File too large (max 5MB).');
      setCanRetry(false);
      return;
    }
    setErrorMsg('');
    setCanRetry(false);
    setResumeFile(file);
  };

  const handleClearFile = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setResumeFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      validateAndSelectFile(files[0]);
    }
  };

  const handleLoadSample = () => {
    if (isAnalyzing) return;
    setTargetJobTitle(SAMPLE_ANALYSIS_INPUT.targetTitle);
    setJobDesc(SAMPLE_ANALYSIS_INPUT.jobDescription);
    setInputMode('paste');
    setPastedText(SAMPLE_ANALYSIS_INPUT.resumeText);
    setResumeFile(null);
    setSampleLoaded(true);
    setErrorMsg('');
    setCanRetry(false);
  };

  const handleClearSample = () => {
    if (isAnalyzing) return;
    setTargetJobTitle('');
    setJobDesc('');
    setPastedText('');
    setResumeFile(null);
    setSampleLoaded(false);
    setErrorMsg('');
    setCanRetry(false);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isAnalyzing) return;

    setErrorMsg('');
    setCanRetry(false);

    if (inputMode === 'file') {
      if (!resumeFile) {
        setErrorMsg('Please upload your resume (PDF or DOCX).');
        return;
      }
      const nameLower = resumeFile.name.toLowerCase();
      if (!nameLower.endsWith('.pdf') && !nameLower.endsWith('.docx')) {
        setErrorMsg('Only PDF and DOCX files are supported.');
        return;
      }
      if (resumeFile.size > MAX_FILE_BYTES) {
        setErrorMsg('File too large (max 5MB).');
        return;
      }
    } else if (pastedText.trim().length < 50) {
      setErrorMsg('Please paste your resume text (minimum 50 characters).');
      return;
    }

    const trimmedJd = jobDesc.trim();
    if (!trimmedJd) {
      setErrorMsg('Please paste the Job Description.');
      return;
    }
    if (trimmedJd.length < 50) {
      setErrorMsg('Job description must be at least 50 characters.');
      return;
    }

    const formData = new FormData();
    if (inputMode === 'file') {
      formData.append('resume', resumeFile);
    } else {
      formData.append('resume_text', pastedText.trim());
    }
    formData.append('job_desc', trimmedJd);

    setIsAnalyzing(true);
    try {
      const data = await analyzeResume(formData);
      onAnalysisSuccess({
        result: data,
        targetRole: targetJobTitle.trim() || 'Provided Job Description',
      });
      navigate('/results');
      window.scrollTo(0, 0);
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong during analysis.');
      setCanRetry(Boolean(err.retryable));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const coldStartHelperText =
    elapsedSeconds >= 15
      ? 'Still working — almost ready, thank you for waiting...'
      : elapsedSeconds >= 4
        ? 'Waking up analysis server — first visit can take ~30–45 seconds...'
        : null;

  return (
    <section
      id="upload"
      className="page-section w-full flex-grow flex flex-col justify-center py-4 md:py-6 px-4 sm:px-6 animate-fade-in"
    >
      <div className="max-w-5xl mx-auto w-full">
        <div className="text-center mb-4 md:mb-6">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-dark dark:text-white mb-1.5">
            Analyze your Resume
          </h2>
          <p className="text-gray-600 dark:text-gray-400 font-medium max-w-2xl mx-auto text-sm md:text-base">
            Paste the job details below to generate your match report.
            <span className="block mt-0.5 text-xs md:text-sm text-gray-500 dark:text-gray-400">
              Built for Software &amp; Tech roles.
            </span>
          </p>
        </div>

        <form
          id="analysis-form"
          onSubmit={handleSubmit}
          className="space-y-3.5 bg-white/40 dark:bg-black/40 backdrop-blur-sm p-4 sm:p-5 md:p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl"
        >
          <div>
            <label
              htmlFor="target-job-title"
              className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5"
            >
              Target Job Title
            </label>
            <input
              type="text"
              id="target-job-title"
              value={targetJobTitle}
              onChange={(e) => setTargetJobTitle(e.target.value)}
              placeholder="e.g. Senior Full Stack Developer"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111] text-gray-900 dark:text-white focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col h-full">
              <label
                htmlFor="job-desc"
                className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5"
              >
                Job Description
              </label>
              <textarea
                id="job-desc"
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                placeholder="Paste the full job requirements here..."
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111] text-gray-900 dark:text-white focus:outline-none focus:border-primary resize-none flex-grow min-h-[135px] transition-colors"
              />
            </div>

            <div className="flex flex-col h-full w-full">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                  Resume Input
                </label>
                <div className="flex gap-1 text-xs bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg border border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => setInputMode('file')}
                    className={`px-2.5 py-1 rounded font-bold transition-all ${
                      inputMode === 'file'
                        ? 'bg-white dark:bg-dark text-dark dark:text-white shadow-sm'
                        : 'text-gray-500 hover:text-dark dark:hover:text-white'
                    }`}
                  >
                    File
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('paste')}
                    className={`px-2.5 py-1 rounded font-bold transition-all ${
                      inputMode === 'paste'
                        ? 'bg-white dark:bg-dark text-dark dark:text-white shadow-sm'
                        : 'text-gray-500 hover:text-dark dark:hover:text-white'
                    }`}
                  >
                    Paste Text
                  </button>
                </div>
              </div>

              {inputMode === 'file' ? (
                <div className="flex-grow flex flex-col">
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="resume-upload"
                    className="hidden"
                    accept=".pdf,.docx"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        validateAndSelectFile(e.target.files[0]);
                      }
                    }}
                  />
                  <label
                    id="dropzone"
                    htmlFor="resume-upload"
                    onDragEnter={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDragging(true);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDragging(false);
                    }}
                    onDrop={handleDrop}
                    className={`flex-grow flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-4 bg-white dark:bg-[#111] hover:border-primary dark:hover:border-primary cursor-pointer group text-center min-h-[135px] w-full transition-colors relative ${
                      isDragging
                        ? 'border-primary bg-blue-50 dark:bg-blue-900/10'
                        : 'border-gray-300 dark:border-gray-700'
                    }`}
                  >
                    {resumeFile && (
                      <button
                        type="button"
                        onClick={handleClearFile}
                        aria-label="Remove selected file"
                        className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-red-500 dark:hover:text-red-400 flex items-center justify-center text-xs font-bold transition-colors"
                      >
                        ×
                      </button>
                    )}

                    {resumeFile ? (
                      <svg
                        className="w-8 h-8 mx-auto text-primary mb-2 transition-colors pointer-events-none"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    ) : (
                      <svg
                        className={`w-8 h-8 mx-auto mb-2 transition-colors pointer-events-none ${
                          isDragging ? 'text-primary' : 'text-gray-400 group-hover:text-primary'
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                      </svg>
                    )}

                    <span
                      className={`text-sm font-bold block mb-1 pointer-events-none break-all px-4 ${
                        resumeFile ? 'text-primary' : 'text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      {resumeFile ? resumeFile.name : 'Drag & drop your PDF or DOCX here'}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium pointer-events-none">
                      {resumeFile ? (
                        'Click or drag to change file'
                      ) : (
                        <>
                          or <span className="text-primary underline cursor-pointer">Browse Files</span> (Max 5MB)
                        </>
                      )}
                    </span>
                  </label>
                </div>
              ) : (
                <div className="flex-grow flex flex-col">
                  <textarea
                    id="resume-paste-text"
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder="Paste your complete resume text here (minimum 50 characters)..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#111] text-gray-900 dark:text-white focus:outline-none focus:border-primary resize-none flex-grow min-h-[135px] transition-colors"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 flex flex-col items-center gap-2">
            <button
              type="submit"
              id="analyze-btn"
              disabled={isAnalyzing}
              className="button-87 w-full sm:w-64 h-12 text-sm font-bold tracking-wider rounded-lg uppercase items-center justify-center gap-2"
            >
              <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Now'}</span>
              {isAnalyzing && (
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              )}
            </button>

            {coldStartHelperText ? (
              <p className="text-xs text-amber-600 dark:text-amber-400 font-medium text-center">
                {coldStartHelperText}
              </p>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                {sampleLoaded ? (
                  <>
                    Sample loaded ·{' '}
                    <button
                      type="button"
                      onClick={handleClearSample}
                      disabled={isAnalyzing}
                      className="text-primary font-semibold hover:underline disabled:opacity-50"
                    >
                      Clear
                    </button>
                  </>
                ) : (
                  <>
                    No resume handy?{' '}
                    <button
                      type="button"
                      onClick={handleLoadSample}
                      disabled={isAnalyzing}
                      className="text-primary font-semibold hover:underline disabled:opacity-50"
                    >
                      Try a sample
                    </button>
                  </>
                )}
                {onOpenPrivacy && (
                  <>
                    {' · '}
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="hover:text-dark dark:hover:text-white hover:underline transition-colors"
                    >
                      Privacy
                    </button>
                  </>
                )}
              </p>
            )}
          </div>

          {errorMsg && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-center">
              <p id="error-message" className="text-red-500 text-sm font-bold">
                {errorMsg}
              </p>
              {canRetry && (
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/40 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
