import { useState, useEffect } from 'react'
import { Users, Play, Clock, Target, Award, TrendingUp, CheckCircle2, AlertCircle, Lightbulb, BookOpen, BarChart3 } from 'lucide-react'
import axios from 'axios'

interface Question {
  question: string
  type: string
  difficulty: string
  expected_duration_minutes: number
  key_points: string[]
  hints: string[]
}

interface Answer {
  question_index: number
  answer: string
  time_spent_seconds: number
}

interface Evaluation {
  question_index: number
  score: number
  strengths: string[]
  improvements: string[]
  model_answer: string
  detailed_feedback: string
  key_points_covered: string[]
  key_points_missed: string[]
  time_spent: number
}

interface FinalFeedback {
  overall_assessment: string
  top_strengths: string[]
  top_improvements: string[]
  recommendations: string[]
  passing_likelihood: string
  technical_rating: number
  communication_rating: number
  problem_solving_rating: number
  readiness_level: string
  next_steps: string[]
}

interface InterviewResult {
  overall_score: number
  individual_evaluations: Evaluation[]
  final_feedback: FinalFeedback
}

export default function MockInterview() {
  // Setup state
  const [role, setRole] = useState('')
  const [interviewType, setInterviewType] = useState('technical')
  const [difficulty, setDifficulty] = useState('mid')
  const [company, setCompany] = useState('General')
  const [duration, setDuration] = useState(30)
  const [focusAreas, setFocusAreas] = useState('')

  // Interview state
  const [sessionId, setSessionId] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [questionStartTime, setQuestionStartTime] = useState(0)
  
  // UI state
  const [stage, setStage] = useState<'setup' | 'interview' | 'results'>('setup')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<InterviewResult | null>(null)

  // Available options
  const [roles, setRoles] = useState<string[]>([])
  const [interviewTypes, setInterviewTypes] = useState<any[]>([])
  const [initError, setInitError] = useState('')
  const [isLoadingOptions, setIsLoadingOptions] = useState(true)

  useEffect(() => {
    setIsLoadingOptions(true)
    
    // Fetch available roles and types
    Promise.all([
      axios.get('http://localhost:8000/api/mock-interview/roles')
        .then(res => {
          setRoles(res.data.roles || [])
        })
        .catch(err => {
          console.error('Failed to fetch roles:', err)
          setInitError('Failed to load interview options. Using defaults.')
          // Set default values if API fails
          setRoles(['Software Engineer', 'Data Scientist', 'Product Manager', 'DevOps Engineer', 'Full Stack Developer'])
        }),
      
      axios.get('http://localhost:8000/api/mock-interview/interview-types')
        .then(res => {
          setInterviewTypes(res.data.types || [])
        })
        .catch(err => {
          console.error('Failed to fetch interview types:', err)
          // Set default values if API fails
          setInterviewTypes([
            { value: 'technical', label: 'Technical Interview', description: 'Core technical knowledge and problem-solving' },
            { value: 'behavioral', label: 'Behavioral Interview', description: 'Past experiences and soft skills' },
            { value: 'system-design', label: 'System Design', description: 'Architecture and scalability' }
          ])
        })
    ]).finally(() => {
      setIsLoadingOptions(false)
    })
  }, [])

  const startInterview = async () => {
    if (!role) {
      alert('Please select a role')
      return
    }

    setLoading(true)
    try {
      const response = await axios.post('http://localhost:8000/api/mock-interview/start', {
        role,
        interview_type: interviewType,
        difficulty,
        company,
        duration_minutes: duration,
        focus_areas: focusAreas.split(',').map(a => a.trim()).filter(a => a)
      })

      setSessionId(response.data.session_id)
      setQuestions(response.data.questions)
      setStage('interview')
      setQuestionStartTime(Date.now())
    } catch (error) {
      console.error('Failed to start interview:', error)
      alert('Failed to start interview. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const submitAnswer = () => {
    if (!currentAnswer.trim()) {
      alert('Please provide an answer')
      return
    }

    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000)
    const newAnswers = [...answers, {
      question_index: currentQuestion,
      answer: currentAnswer,
      time_spent_seconds: timeSpent
    }]
    
    setAnswers(newAnswers)
    setCurrentAnswer('')

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setQuestionStartTime(Date.now())
    } else {
      finishInterview(newAnswers)
    }
  }

  const finishInterview = async (finalAnswers: Answer[]) => {
    setLoading(true)
    try {
      const response = await axios.post('http://localhost:8000/api/mock-interview/evaluate', {
        session_id: sessionId,
        responses: finalAnswers
      })

      setResult(response.data)
      setStage('results')
    } catch (error) {
      console.error('Failed to evaluate interview:', error)
      alert('Failed to evaluate interview. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const resetInterview = () => {
    setStage('setup')
    setSessionId('')
    setQuestions([])
    setCurrentQuestion(0)
    setAnswers([])
    setCurrentAnswer('')
    setResult(null)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400 bg-green-500/10'
    if (score >= 60) return 'text-yellow-400 bg-yellow-500/10'
    return 'text-red-400 bg-red-500/10'
  }

  const getDifficultyColor = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'entry': return 'text-green-400 bg-green-500/10'
      case 'mid': return 'text-yellow-400 bg-yellow-500/10'
      case 'senior': return 'text-orange-400 bg-orange-500/10'
      case 'expert': return 'text-red-400 bg-red-500/10'
      default: return 'text-slate-400 bg-slate-500/10'
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Users className="w-8 h-8 text-purple-400" />
          AI Mock Interview
        </h1>
        <p className="text-slate-400">
          Practice with AI-powered interviews and get real-time feedback to ace your next interview
        </p>
      </div>

      {/* Setup Stage */}
      {stage === 'setup' && (
        <div className="space-y-6">
          {isLoadingOptions ? (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-12 text-center">
              <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-white font-semibold">Loading Interview Options...</p>
            </div>
          ) : (
            <>
              {initError && (
                <div className="bg-yellow-900/30 border border-yellow-500/50 rounded-lg p-4 text-yellow-400 text-sm">
                  {initError}
                </div>
              )}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-400" />
              Interview Setup
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Role Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Target Role *
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select a role</option>
                  {roles.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              {/* Interview Type */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Interview Type *
                </label>
                <select
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {interviewTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                {interviewTypes.find(t => t.value === interviewType) && (
                  <p className="text-sm text-slate-400 mt-1">
                    {interviewTypes.find(t => t.value === interviewType)?.description}
                  </p>
                )}
              </div>

              {/* Difficulty Level */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior Level</option>
                  <option value="expert">Expert/Principal</option>
                </select>
              </div>

              {/* Company */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Target Company (Optional)
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., Google, Amazon, Startup"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Duration (minutes)
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value={15}>Quick (15 min)</option>
                  <option value={30}>Standard (30 min)</option>
                  <option value={45}>Extended (45 min)</option>
                  <option value={60}>Full Session (60 min)</option>
                </select>
              </div>

              {/* Focus Areas */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Focus Areas (comma-separated, optional)
                </label>
                <input
                  type="text"
                  value={focusAreas}
                  onChange={(e) => setFocusAreas(e.target.value)}
                  placeholder="e.g., React, System Design, Leadership"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <button
              onClick={startInterview}
              disabled={loading || !role}
              className="mt-8 w-full md:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-semibold text-lg transition-all flex items-center gap-3 justify-center"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Preparing Interview...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  Start Mock Interview
                </>
              )}
            </button>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-xl p-5">
              <Clock className="w-8 h-8 text-blue-400 mb-3" />
              <h3 className="font-semibold text-white mb-2">Real-Time Practice</h3>
              <p className="text-sm text-slate-400">Simulated interview experience with timed questions</p>
            </div>
            <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20 rounded-xl p-5">
              <Award className="w-8 h-8 text-green-400 mb-3" />
              <h3 className="font-semibold text-white mb-2">AI-Powered Feedback</h3>
              <p className="text-sm text-slate-400">Detailed evaluation with actionable improvements</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-xl p-5">
              <TrendingUp className="w-8 h-8 text-purple-400 mb-3" />
              <h3 className="font-semibold text-white mb-2">Track Progress</h3>
              <p className="text-sm text-slate-400">Monitor improvement across multiple sessions</p>
            </div>
          </div>
            </>
          )}
        </div>
      )}

      {/* Interview Stage */}
      {stage === 'interview' && !loading && (
        <div className="space-y-6">
          {/* Progress */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Question {currentQuestion + 1} of {questions.length}
                </h3>
                <p className="text-sm text-slate-400">
                  {questions[currentQuestion]?.type} • {questions[currentQuestion]?.difficulty}
                </p>
              </div>
              <div className="flex items-center gap-2 text-purple-400">
                <Clock className="w-5 h-5" />
                <span className="font-semibold">
                  ~{questions[currentQuestion]?.expected_duration_minutes} min
                </span>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-600 to-indigo-600 h-2 rounded-full transition-all"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8">
            <div className="mb-6">
              <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4 ${getDifficultyColor(questions[currentQuestion]?.difficulty)}`}>
                {questions[currentQuestion]?.difficulty} Level
              </div>
              <h2 className="text-2xl font-bold text-white mb-6">
                {questions[currentQuestion]?.question}
              </h2>
            </div>

            {/* Hints */}
            {questions[currentQuestion]?.hints && questions[currentQuestion].hints.length > 0 && (
              <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-indigo-400 mb-2">Hints to consider:</h4>
                    <ul className="space-y-1">
                      {questions[currentQuestion].hints.map((hint, idx) => (
                        <li key={idx} className="text-sm text-slate-300">• {hint}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Answer Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Your Answer
              </label>
              <textarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here... Be specific and provide examples where possible."
                rows={12}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              />
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-slate-400">
                  {currentAnswer.length} characters
                </span>
                <span className="text-sm text-slate-400">
                  Time: {Math.floor((Date.now() - questionStartTime) / 1000)}s
                </span>
              </div>
            </div>

            <button
              onClick={submitAnswer}
              disabled={!currentAnswer.trim()}
              className="w-full md:w-auto px-8 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-2 justify-center"
            >
              {currentQuestion < questions.length - 1 ? (
                <>Next Question →</>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Finish Interview
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Results Stage - Added comprehensive results display */}
      {stage === 'results' && result && (
        <div className="space-y-6">
          <button
            onClick={resetInterview}
            className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
          >
            ← Start New Interview
          </button>

          {/* Overall Score */}
          <div className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 border border-purple-500/30 rounded-xl p-8">
            <div className="text-center">
              <Award className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-white mb-2">Interview Complete!</h2>
              <div className="text-6xl font-bold text-purple-400 mb-4">
                {result.overall_score}/100
              </div>
              <div className="inline-block px-6 py-2 bg-purple-500/20 border border-purple-500/30 rounded-full">
                <span className="text-purple-300 font-semibold">
                  {result.final_feedback.readiness_level}
                </span>
              </div>
            </div>
          </div>

          {/* Ratings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400">Technical Skills</span>
                <span className="text-lg font-semibold text-white">
                  {result.final_feedback.technical_rating}/10
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${(result.final_feedback.technical_rating / 10) * 100}%` }}
                />
              </div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400">Communication</span>
                <span className="text-lg font-semibold text-white">
                  {result.final_feedback.communication_rating}/10
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${(result.final_feedback.communication_rating / 10) * 100}%` }}
                />
              </div>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400">Problem Solving</span>
                <span className="text-lg font-semibold text-white">
                  {result.final_feedback.problem_solving_rating}/10
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${(result.final_feedback.problem_solving_rating / 10) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Overall Assessment */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Overall Assessment</h3>
            <p className="text-slate-300 leading-relaxed">{result.final_feedback.overall_assessment}</p>
          </div>

          {/* Strengths & Improvements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                Top Strengths
              </h3>
              <ul className="space-y-3">
                {result.final_feedback.top_strengths.map((strength, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-slate-300">
                    <span className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 font-semibold text-sm flex-shrink-0">
                      {idx + 1}
                    </span>
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-400" />
                Areas for Improvement
              </h3>
              <ul className="space-y-3">
                {result.final_feedback.top_improvements.map((improvement, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-slate-300">
                    <span className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-400 font-semibold text-sm flex-shrink-0">
                      {idx + 1}
                    </span>
                    <span>{improvement}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Question-by-Question */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-400" />
              Question-by-Question Analysis
            </h3>

            <div className="space-y-6">
              {result.individual_evaluations.map((evaluation, idx) => (
                <div key={idx} className="p-5 bg-slate-900/50 border border-slate-700 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-white">Question {evaluation.question_index + 1}</h4>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-slate-400">
                        Time: {evaluation.time_spent}s
                      </span>
                      <span className={`px-4 py-1 rounded-full font-semibold ${getScoreColor(evaluation.score)}`}>
                        {evaluation.score}/100
                      </span>
                    </div>
                  </div>

                  <p className="text-slate-300 mb-4">{evaluation.detailed_feedback}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h5 className="text-sm font-semibold text-green-400 mb-2">✓ What you did well:</h5>
                      <ul className="space-y-1">
                        {evaluation.strengths.map((s, sidx) => (
                          <li key={sidx} className="text-sm text-slate-400">• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold text-yellow-400 mb-2">→ To improve:</h5>
                      <ul className="space-y-1">
                        {evaluation.improvements.map((i, iidx) => (
                          <li key={iidx} className="text-sm text-slate-400">• {i}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {evaluation.model_answer && (
                    <details className="mt-4">
                      <summary className="cursor-pointer text-sm font-semibold text-indigo-400 hover:text-indigo-300">
                        View Model Answer
                      </summary>
                      <div className="mt-3 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
                        <p className="text-sm text-slate-300">{evaluation.model_answer}</p>
                      </div>
                    </details>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-400" />
              Personalized Recommendations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.final_feedback.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-3 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                  <Lightbulb className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-300">{rec}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/20 rounded-xl p-6">
            <h3 className="text-xl font-semibold text-white mb-4">Next Steps</h3>
            <ul className="space-y-3">
              {result.final_feedback.next_steps.map((step, idx) => (
                <li key={idx} className="flex items-center gap-3 text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-purple-400 flex-shrink-0" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-12 text-center">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white font-semibold mb-2">
            {stage === 'setup' ? 'Preparing Your Interview...' : 'Evaluating Your Performance...'}
          </p>
          <p className="text-slate-400 text-sm">
            {stage === 'setup' ? 'AI is generating personalized questions' : 'AI is analyzing your answers and providing feedback'}
          </p>
        </div>
      )}
    </div>
  )
}
