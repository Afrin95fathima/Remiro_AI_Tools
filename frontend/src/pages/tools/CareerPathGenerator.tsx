import { useState } from 'react'
import { TrendingUp, Target, Briefcase, GraduationCap, MapPin, Clock, DollarSign, BookOpen, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react'
import axios from 'axios'

interface RoadmapPhase {
  phase_number: number
  phase_name: string
  duration: string
  goal: string
  skills_to_learn: string[]
  resources: string[]
  projects: string[]
  milestones: string[]
}

interface KeySkill {
  skill: string
  priority: string
  current_level: string
  target_level: string
}

interface CareerOption {
  career_title: string
  match_percentage: number
  overview: string
  timeline: string
  entry_salary: string
  mid_salary: string
  senior_salary: string
  roadmap_phases: RoadmapPhase[]
  key_skills: KeySkill[]
  certifications: string[]
  difficulty: string
  job_outlook: string
}

interface ActionPlanWeek {
  week: number
  tasks: string[]
}

interface CareerPathResult {
  career_options: CareerOption[]
  action_plan_30_days: ActionPlanWeek[]
  alternative_paths: string[]
}

export default function CareerPathGenerator() {
  // Form state
  const [currentStatus, setCurrentStatus] = useState('')
  const [educationLevel, setEducationLevel] = useState('')
  const [fieldOfInterest, setFieldOfInterest] = useState('')
  const [skills, setSkills] = useState('')
  const [experienceLevel, setExperienceLevel] = useState('')
  const [shortTermGoals, setShortTermGoals] = useState('')
  const [mediumTermGoals, setMediumTermGoals] = useState('')
  const [longTermGoals, setLongTermGoals] = useState('')
  const [locationPreference, setLocationPreference] = useState('Flexible')
  const [salaryExpectation, setSalaryExpectation] = useState('Market rate')
  const [workLifeBalance, setWorkLifeBalance] = useState('Balanced')
  const [learningPreference, setLearningPreference] = useState('')

  // UI state
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CareerPathResult | null>(null)
  const [selectedCareer, setSelectedCareer] = useState<number>(0)
  const [currentStep, setCurrentStep] = useState(1)

  const handleGenerate = async () => {
    if (!currentStatus || !educationLevel || !fieldOfInterest || !experienceLevel || !learningPreference) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      const response = await axios.post('http://localhost:8000/api/career-path/generate', {
        current_status: currentStatus,
        education_level: educationLevel,
        field_of_interest: fieldOfInterest,
        skills: skills.split(',').map(s => s.trim()).filter(s => s),
        experience_level: experienceLevel,
        short_term_goals: shortTermGoals,
        medium_term_goals: mediumTermGoals,
        long_term_goals: longTermGoals,
        location_preference: locationPreference,
        salary_expectation: salaryExpectation,
        work_life_balance: workLifeBalance,
        learning_preference: learningPreference
      })

      setResult(response.data.data)
      setSelectedCareer(0)
    } catch (error) {
      console.error('Career path generation failed:', error)
      alert('Failed to generate career paths. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high': return 'text-red-400 bg-red-500/10 border-red-500/20'
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'
      case 'low': return 'text-green-400 bg-green-500/10 border-green-500/20'
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20'
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'text-green-400'
      case 'medium': return 'text-yellow-400'
      case 'hard': return 'text-red-400'
      default: return 'text-slate-400'
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <TrendingUp className="w-8 h-8 text-purple-400" />
          Career Path Generator
        </h1>
        <p className="text-slate-400">
          AI-powered personalized career recommendations with detailed roadmaps and action plans
        </p>
      </div>

      {!result ? (
        <div className="space-y-6">
          {/* Progress Steps */}
          <div className="flex items-center gap-4 mb-8">
            {[1, 2, 3].map(step => (
              <div key={step} className="flex items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                  currentStep >= step ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-400'
                }`}>
                  {step}
                </div>
                <span className={`text-sm ${currentStep >= step ? 'text-white' : 'text-slate-400'}`}>
                  {step === 1 ? 'Profile' : step === 2 ? 'Goals' : 'Preferences'}
                </span>
                {step < 3 && <ArrowRight className="w-4 h-4 text-slate-600 ml-2" />}
              </div>
            ))}
          </div>

          {/* Step 1: Profile */}
          {currentStep === 1 && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 space-y-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-purple-400" />
                Your Profile
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Current Status *
                  </label>
                  <select
                    value={currentStatus}
                    onChange={(e) => setCurrentStatus(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select status</option>
                    <option value="student">Student</option>
                    <option value="working">Working Professional</option>
                    <option value="career_changer">Career Changer</option>
                    <option value="unemployed">Unemployed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Education Level *
                  </label>
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select education</option>
                    <option value="high_school">High School</option>
                    <option value="bachelors">Bachelor's Degree</option>
                    <option value="masters">Master's Degree</option>
                    <option value="phd">PhD</option>
                    <option value="self_taught">Self-Taught</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Field of Interest *
                  </label>
                  <select
                    value={fieldOfInterest}
                    onChange={(e) => setFieldOfInterest(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select field</option>
                    <option value="Technology">Technology</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Business & Finance">Business & Finance</option>
                    <option value="Creative Arts & Design">Creative Arts & Design</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Education">Education</option>
                    <option value="Marketing & Sales">Marketing & Sales</option>
                    <option value="Data & Analytics">Data & Analytics</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Experience Level *
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select experience</option>
                    <option value="0-2">0-2 years</option>
                    <option value="2-5">2-5 years</option>
                    <option value="5-10">5-10 years</option>
                    <option value="10+">10+ years</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Current Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g., JavaScript, React, Python, Communication"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <button
                onClick={() => setCurrentStep(2)}
                disabled={!currentStatus || !educationLevel || !fieldOfInterest || !experienceLevel}
                className="w-full md:w-auto px-8 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
              >
                Next: Goals
              </button>
            </div>
          )}

          {/* Step 2: Goals */}
          {currentStep === 2 && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 space-y-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-400" />
                Your Career Goals
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Short-term Goals (1-2 years)
                  </label>
                  <textarea
                    value={shortTermGoals}
                    onChange={(e) => setShortTermGoals(e.target.value)}
                    placeholder="What do you want to achieve in the next 1-2 years?"
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Medium-term Goals (3-5 years)
                  </label>
                  <textarea
                    value={mediumTermGoals}
                    onChange={(e) => setMediumTermGoals(e.target.value)}
                    placeholder="What are your goals for the next 3-5 years?"
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Long-term Goals (5+ years)
                  </label>
                  <textarea
                    value={longTermGoals}
                    onChange={(e) => setLongTermGoals(e.target.value)}
                    placeholder="What's your long-term career vision?"
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => setCurrentStep(3)}
                  className="flex-1 md:flex-none px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                >
                  Next: Preferences
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Preferences */}
          {currentStep === 3 && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 space-y-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-400" />
                Learning & Preferences
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Learning Preference *
                  </label>
                  <select
                    value={learningPreference}
                    onChange={(e) => setLearningPreference(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select preference</option>
                    <option value="self_paced">Self-Paced Online</option>
                    <option value="structured">Structured Courses</option>
                    <option value="bootcamp">Bootcamp</option>
                    <option value="traditional">Traditional Education</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Location Preference
                  </label>
                  <input
                    type="text"
                    value={locationPreference}
                    onChange={(e) => setLocationPreference(e.target.value)}
                    placeholder="e.g., Remote, New York, Flexible"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Salary Expectation
                  </label>
                  <input
                    type="text"
                    value={salaryExpectation}
                    onChange={(e) => setSalaryExpectation(e.target.value)}
                    placeholder="e.g., $80,000+, Market rate"
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Work-Life Balance Priority
                  </label>
                  <select
                    value={workLifeBalance}
                    onChange={(e) => setWorkLifeBalance(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="High">High Priority</option>
                    <option value="Balanced">Balanced</option>
                    <option value="Low">Career-Focused</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={loading || !learningPreference}
                  className="flex-1 md:flex-none px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all flex items-center gap-2 justify-center"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing Your Profile...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate Career Paths
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Back Button */}
          <button
            onClick={() => setResult(null)}
            className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
          >
            ← New Analysis
          </button>

          {/* Career Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {result.career_options.map((career, index) => (
              <button
                key={index}
                onClick={() => setSelectedCareer(index)}
                className={`p-6 rounded-xl border-2 transition-all text-left ${
                  selectedCareer === index
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-white">{career.career_title}</h3>
                  <span className="px-3 py-1 bg-green-500/10 text-green-400 rounded-full text-sm font-semibold">
                    {career.match_percentage}%
                  </span>
                </div>
                <p className="text-sm text-slate-400 mb-4 line-clamp-2">{career.overview}</p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Clock className="w-4 h-4 text-purple-400" />
                    {career.timeline}
                  </div>
                  <div className="flex items-center gap-2 text-slate-300">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    {career.entry_salary}
                  </div>
                  <div className={`flex items-center gap-2 font-medium ${getDifficultyColor(career.difficulty)}`}>
                    <Target className="w-4 h-4" />
                    {career.difficulty} difficulty
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Selected Career Details */}
          {result.career_options[selectedCareer] && (
            <div className="space-y-6">
              {/* Overview Card */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                <h2 className="text-2xl font-bold text-white mb-4">
                  {result.career_options[selectedCareer].career_title}
                </h2>
                <p className="text-slate-300 mb-6">{result.career_options[selectedCareer].overview}</p>

                {/* Salary Progression */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-slate-900/50 rounded-lg">
                    <div className="text-sm text-slate-400 mb-1">Entry Level</div>
                    <div className="text-lg font-semibold text-green-400">
                      {result.career_options[selectedCareer].entry_salary}
                    </div>
                  </div>
                  <div className="p-4 bg-slate-900/50 rounded-lg">
                    <div className="text-sm text-slate-400 mb-1">Mid Level</div>
                    <div className="text-lg font-semibold text-green-400">
                      {result.career_options[selectedCareer].mid_salary}
                    </div>
                  </div>
                  <div className="p-4 bg-slate-900/50 rounded-lg">
                    <div className="text-sm text-slate-400 mb-1">Senior Level</div>
                    <div className="text-lg font-semibold text-green-400">
                      {result.career_options[selectedCareer].senior_salary}
                    </div>
                  </div>
                </div>

                {/* Job Outlook */}
                <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                  <div className="flex items-center gap-2 text-purple-400 font-semibold mb-1">
                    <TrendingUp className="w-5 h-5" />
                    Job Market Outlook
                  </div>
                  <p className="text-slate-300">{result.career_options[selectedCareer].job_outlook}</p>
                </div>
              </div>

              {/* Roadmap Phases */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple-400" />
                  Your Learning Roadmap
                </h3>

                <div className="space-y-6">
                  {result.career_options[selectedCareer].roadmap_phases.map((phase, idx) => (
                    <div key={idx} className="p-5 bg-slate-900/50 border border-slate-700 rounded-lg">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-semibold">
                          {phase.phase_number}
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold text-white">{phase.phase_name}</h4>
                          <p className="text-sm text-slate-400">{phase.duration}</p>
                        </div>
                      </div>

                      <p className="text-slate-300 mb-4 font-medium">{phase.goal}</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Skills */}
                        {phase.skills_to_learn.length > 0 && (
                          <div>
                            <h5 className="text-sm font-semibold text-slate-400 mb-2">Skills to Learn</h5>
                            <div className="flex flex-wrap gap-2">
                              {phase.skills_to_learn.map((skill, sidx) => (
                                <span
                                  key={sidx}
                                  className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-sm"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Resources */}
                        {phase.resources.length > 0 && (
                          <div>
                            <h5 className="text-sm font-semibold text-slate-400 mb-2">Learning Resources</h5>
                            <ul className="space-y-1">
                              {phase.resources.map((resource, ridx) => (
                                <li key={ridx} className="text-sm text-slate-300 flex items-center gap-2">
                                  <BookOpen className="w-3 h-3 text-purple-400" />
                                  {resource}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Projects */}
                        {phase.projects.length > 0 && (
                          <div>
                            <h5 className="text-sm font-semibold text-slate-400 mb-2">Practice Projects</h5>
                            <ul className="space-y-1">
                              {phase.projects.map((project, pidx) => (
                                <li key={pidx} className="text-sm text-slate-300 flex items-center gap-2">
                                  <CheckCircle2 className="w-3 h-3 text-green-400" />
                                  {project}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Milestones */}
                        {phase.milestones.length > 0 && (
                          <div>
                            <h5 className="text-sm font-semibold text-slate-400 mb-2">Key Milestones</h5>
                            <ul className="space-y-1">
                              {phase.milestones.map((milestone, midx) => (
                                <li key={midx} className="text-sm text-slate-300 flex items-center gap-2">
                                  <Target className="w-3 h-3 text-yellow-400" />
                                  {milestone}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Skills */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-purple-400" />
                  Skills Development Plan
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-400">Skill</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-400">Priority</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-400">Current Level</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-400">Target Level</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.career_options[selectedCareer].key_skills.map((skill, idx) => (
                        <tr key={idx} className="border-b border-slate-800">
                          <td className="py-3 px-4 text-white font-medium">{skill.skill}</td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPriorityColor(skill.priority)}`}>
                              {skill.priority}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-400">{skill.current_level}</td>
                          <td className="py-3 px-4 text-green-400 font-medium">{skill.target_level}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Certifications */}
                {result.career_options[selectedCareer].certifications.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-slate-400 mb-3">Recommended Certifications</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.career_options[selectedCareer].certifications.map((cert, idx) => (
                        <span
                          key={idx}
                          className="px-4 py-2 bg-yellow-500/10 text-yellow-400 rounded-lg text-sm font-medium border border-yellow-500/20"
                        >
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 30-Day Action Plan */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-purple-400" />
                  Your 30-Day Action Plan
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {result.action_plan_30_days.map((week, idx) => (
                    <div key={idx} className="p-4 bg-slate-900/50 border border-slate-700 rounded-lg">
                      <h4 className="text-sm font-semibold text-purple-400 mb-3">Week {week.week}</h4>
                      <ul className="space-y-2">
                        {week.tasks.map((task, tidx) => (
                          <li key={tidx} className="text-sm text-slate-300 flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alternative Paths */}
              {result.alternative_paths.length > 0 && (
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-white mb-4">Alternative Career Paths to Consider</h3>
                  <div className="flex flex-wrap gap-3">
                    {result.alternative_paths.map((path, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors cursor-pointer"
                      >
                        {path}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
