import { useState } from 'react'
import { Target, TrendingUp, BookOpen, Award, FileText, Upload, AlertCircle, CheckCircle2, ChevronRight, Briefcase } from 'lucide-react'
import axios from 'axios'

interface SkillGapResult {
  role: string
  overall_readiness_score: number
  skill_coverage_percentage: number
  summary: {
    strengths: string[]
    critical_gaps: string[]
    quick_wins: string[]
  }
  skill_gap_analysis: {
    skill: string
    required_level: number | string
    current_level: number | string
    gap: number
    gap_severity: string
    importance: string
    confidence: string
    evidence_sources: string[]
  }[]
  recommendations: {
    skill: string
    priority: string
    recommended_actions: {
      type: string
      description: string
      estimated_effort: string
    }[]
  }[]
  explainability_notes: {
    assumptions: string[]
    data_gaps: string[]
    agent_contributions: Record<string, string>
  }
  error?: string
  message?: string
}

export default function SkillGapAnalyzer() {
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [jobDescription, setJobDescription] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<SkillGapResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!resumeFile || !jobDescription) {
      setError('Please provide both a resume and a job description.')
      return
    }

    setAnalyzing(true)
    setError(null)
    
    const formData = new FormData()
    formData.append('resume', resumeFile)
    formData.append('job_description', jobDescription)

    try {
      const response = await axios.post('http://localhost:8000/api/skill-gap/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      setResult(response.data)
    } catch (err: any) {
      console.error('Analysis error:', err)
      setError(err.response?.data?.detail || 'An error occurred during analysis. Please try again.')
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Expert Skill Gap Analyzer</h1>
        <p className="text-slate-400">
          Professional-grade AI analysis of your role-readiness and personalized upskilling roadmap.
        </p>
      </div>

      {/* Input Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Resume Upload */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            Your Resume
          </h2>
          <div className="space-y-4">
            <div 
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                resumeFile ? 'border-green-500/50 bg-green-500/5' : 'border-slate-700 hover:border-indigo-500/50'
              }`}
            >
              <input
                type="file"
                id="resume-upload"
                className="hidden"
                accept=".pdf,.txt,.doc,.docx"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              />
              <label htmlFor="resume-upload" className="cursor-pointer">
                {resumeFile ? (
                  <div className="flex flex-col items-center">
                    <CheckCircle2 className="w-10 h-10 text-green-500 mb-2" />
                    <span className="text-white font-medium">{resumeFile.name}</span>
                    <span className="text-sm text-slate-400 mt-1">Click to change</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <Upload className="w-10 h-10 text-slate-500 mb-2" />
                    <span className="text-slate-300 font-medium">Upload your resume</span>
                    <span className="text-sm text-slate-500 mt-1">PDF, TXT or DOCX</span>
                  </div>
                )}
              </label>
            </div>
          </div>
        </div>

        {/* Job Description Input */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-red-400" />
            Job Description
          </h2>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the target job description or role requirements here..."
            className="w-full h-[150px] px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
          />
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleAnalyze}
          disabled={!resumeFile || !jobDescription || analyzing}
          className="px-12 py-4 bg-red-600 hover:bg-red-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-bold text-lg transition-all transform hover:scale-105 shadow-lg flex items-center gap-3"
        >
          {analyzing ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Analyzing with AI Agents...
            </>
          ) : (
            <>
              <Target className="w-6 h-6" />
              Analyze Readiness
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center gap-3 text-red-200">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {result.error && (
             <div className="p-4 bg-amber-500/10 border border-amber-500/50 rounded-lg text-amber-200 mb-6">
              <p className="font-bold mb-1">Notice: {result.error}</p>
              <p className="text-sm">{result.message}</p>
            </div>
          )}

          {/* Readiness Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/20 border border-indigo-500/30 rounded-2xl p-6 text-center">
              <p className="text-slate-300 text-sm font-medium mb-1">Overall Readiness</p>
              <div className="text-5xl font-black text-indigo-400 mb-2">{result.overall_readiness_score}%</div>
              <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full transition-all duration-1000" 
                  style={{ width: `${result.overall_readiness_score}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/20 border border-emerald-500/30 rounded-2xl p-6 text-center">
              <p className="text-slate-300 text-sm font-medium mb-1">Skill Coverage</p>
              <div className="text-5xl font-black text-emerald-400 mb-2">{result.skill_coverage_percentage}%</div>
              <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-1000" 
                  style={{ width: `${result.skill_coverage_percentage}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-red-900/40 to-red-800/20 border border-red-500/30 rounded-2xl p-6 text-center">
              <p className="text-slate-300 text-sm font-medium mb-1">Critical Gaps</p>
              <div className="text-5xl font-black text-red-500 mb-2">{result.summary.critical_gaps.length}</div>
              <p className="text-xs text-red-300">Blocking roles requirements</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Detailed Gaps Table */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-700 bg-slate-800 flex justify-between items-center">
                  <h3 className="font-bold text-white flex items-center gap-2">
                    <Target className="w-5 h-5 text-red-400" />
                    Skill Gap Analysis
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Skill</th>
                        <th className="px-6 py-4 text-center">Levels (Req / Cur)</th>
                        <th className="px-6 py-4">Gap / Severity</th>
                        <th className="px-6 py-4">Importance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                      {result.skill_gap_analysis.map((gap, i) => (
                        <tr key={i} className="hover:bg-slate-700/30 transition-colors">
                          <td className="px-6 py-4 font-medium text-white">{gap.skill}</td>
                          <td className="px-6 py-4 text-center">
                            <span className="text-indigo-400 font-bold">{gap.required_level}</span>
                            <span className="text-slate-500 mx-2">/</span>
                            <span className="text-emerald-400 font-bold">{gap.current_level}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {gap.gap > 0 ? (
                                <span className={`text-xs px-2 py-1 rounded font-bold ${
                                  gap.gap_severity === 'Critical' ? 'bg-red-500/20 text-red-400' :
                                  gap.gap_severity === 'Moderate' ? 'bg-orange-500/20 text-orange-400' :
                                  'bg-yellow-500/20 text-yellow-400'
                                }`}>
                                  -{gap.gap} {gap.gap_severity}
                                </span>
                              ) : (
                                <span className="text-xs px-2 py-1 rounded font-bold bg-green-500/20 text-green-400">
                                  Perfect Match
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-xs ${
                              gap.importance === 'Critical' ? 'text-red-400 font-bold' : 'text-slate-400'
                            }`}>{gap.importance}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Explainability Notes */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                <h3 className="font-bold text-white mb-4 flex items-center gap-2 text-sm uppercase tracking-wider text-slate-400">
                  <AlertCircle className="w-4 h-4" />
                  Reasoning & Methodology
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div>
                    <h4 className="text-indigo-400 font-semibold mb-2">Assumptions Made</h4>
                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                      {result.explainability_notes.assumptions.map((note, i) => (
                        <li key={i}>{note}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-red-400 font-semibold mb-2">Data Gaps Identified</h4>
                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                      {result.explainability_notes.data_gaps.map((note, i) => (
                        <li key={i}>{note}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Recommendations Sidebar */}
            <div className="space-y-6">
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  Upskilling Path
                </h3>
                <div className="space-y-4">
                  {result.recommendations.map((rec, i) => (
                    <div key={i} className="bg-slate-900/50 rounded-lg p-4 border-l-4 border-indigo-500">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-bold text-white">{rec.skill}</h4>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          rec.priority === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-slate-700 text-slate-300'
                        }`}>
                          {rec.priority}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {rec.recommended_actions.map((action, j) => (
                          <div key={j} className="text-sm">
                            <div className="flex items-center gap-2 text-slate-300 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                              {action.type}
                            </div>
                            <p className="text-slate-400 ml-3.5 mt-1">{action.description}</p>
                            <div className="text-[10px] text-indigo-400 ml-3.5 mt-1 flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              Effort: {action.estimated_effort}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Strengths / Quick Wins */}
              <div className="bg-indigo-900/20 border border-indigo-500/20 rounded-xl p-6">
                <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                  Existing Strengths
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.summary.strengths.map((s, i) => (
                    <span key={i} className="text-xs bg-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-full border border-indigo-500/30">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-emerald-900/20 border border-emerald-500/20 rounded-xl p-6">
                <h3 className="font-bold text-white mb-3 flex items-center gap-2 text-sm">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Quick Upskill Wins
                </h3>
                <div className="space-y-2">
                  {result.summary.quick_wins.map((w, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-emerald-300">
                      <ChevronRight className="w-4 h-4" />
                      {w}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
