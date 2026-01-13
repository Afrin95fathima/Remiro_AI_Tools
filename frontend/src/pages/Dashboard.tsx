import { useEffect, useState } from 'react'
import ToolCard from '../components/ToolCard'
import { 
  FileText, 
  Mail, 
  Target, 
  TrendingUp, 
  Users,
  Sparkles,
  Activity,
  CheckCircle,
  Clock
} from 'lucide-react'
import axios from 'axios'

interface Tool {
  id: string
  name: string
  description: string
  icon: string
  route: string
  color: string
  is_active: boolean
}

export default function Dashboard() {
  const [tools, setTools] = useState<Tool[]>([])
  const [stats, setStats] = useState({
    total_tools: 5,
    active_tools: 5,
    user_progress: {
      resumes_created: 0,
      covers_created: 0,
      skills_analyzed: 0,
      interviews_completed: 0
    }
  })

  useEffect(() => {
    fetchTools()
    fetchStats()
  }, [])

  const fetchTools = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/tools')
      setTools(response.data)
    } catch (error) {
      console.error('Error fetching tools:', error)
      // Fallback to hardcoded tools if API fails
      setTools(defaultTools)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/dashboard/stats')
      setStats(response.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const defaultTools: Tool[] = [
    {
      id: 'resume-builder',
      name: 'Resume Builder',
      description: 'Create professional resumes with AI-powered suggestions and multiple templates',
      icon: 'FileText',
      route: '/tools/resume-builder',
      color: '#4F46E5',
      is_active: true
    },
    {
      id: 'cover-builder',
      name: 'Cover Letter Builder',
      description: 'Generate compelling cover letters tailored to your target job',
      icon: 'Mail',
      route: '/tools/cover-builder',
      color: '#059669',
      is_active: true
    },
    {
      id: 'skill-gap',
      name: 'Skill Gap Analyzer',
      description: 'Identify skill gaps and get personalized learning recommendations',
      icon: 'Target',
      route: '/tools/skill-gap',
      color: '#DC2626',
      is_active: true
    },
    {
      id: 'career-path',
      name: 'Career Path Generator',
      description: 'Discover optimal career paths based on your skills and interests',
      icon: 'TrendingUp',
      route: '/tools/career-path',
      color: '#7C3AED',
      is_active: true
    },
    {
      id: 'mock-interview',
      name: 'Mock Interview',
      description: 'Practice interviews with AI-powered feedback and coaching',
      icon: 'Users',
      route: '/tools/mock-interview',
      color: '#EA580C',
      is_active: true
    }
  ]

  const getIcon = (iconName: string) => {
    const icons: { [key: string]: any } = {
      FileText,
      Mail,
      Target,
      TrendingUp,
      Users
    }
    const IconComponent = icons[iconName] || FileText
    return <IconComponent className="w-7 h-7" />
  }

  const toolsToDisplay = tools.length > 0 ? tools : defaultTools

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Welcome to Remiro AI</h1>
          </div>
          <p className="text-lg text-white/90 max-w-2xl">
            Your AI-powered career development platform. Build resumes, prepare for interviews, 
            analyze skills, and plan your career path—all in one place.
          </p>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-500/20 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Active Tools</p>
              <p className="text-2xl font-bold text-white">{stats.active_tools}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Resumes Created</p>
              <p className="text-2xl font-bold text-white">{stats.user_progress.resumes_created}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Skills Analyzed</p>
              <p className="text-2xl font-bold text-white">{stats.user_progress.skills_analyzed}</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Interviews Done</p>
              <p className="text-2xl font-bold text-white">{stats.user_progress.interviews_completed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tools Section */}
      <div>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Career Development Tools</h2>
          <p className="text-slate-400">Choose a tool to get started with your career journey</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {toolsToDisplay.map((tool) => (
            <ToolCard
              key={tool.id}
              id={tool.id}
              name={tool.name}
              description={tool.description}
              icon={getIcon(tool.icon)}
              route={tool.route}
              color={tool.color}
            />
          ))}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          Quick Tips
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex gap-3">
            <div className="w-2 h-2 bg-indigo-500 rounded-full mt-2"></div>
            <p className="text-slate-300 text-sm">
              Start with the Resume Builder to create a professional resume that stands out
            </p>
          </div>
          <div className="flex gap-3">
            <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
            <p className="text-slate-300 text-sm">
              Use Skill Gap Analyzer to identify areas for improvement in your career
            </p>
          </div>
          <div className="flex gap-3">
            <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
            <p className="text-slate-300 text-sm">
              Practice with Mock Interview to build confidence before real interviews
            </p>
          </div>
          <div className="flex gap-3">
            <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
            <p className="text-slate-300 text-sm">
              Explore Career Paths to visualize your professional growth trajectory
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
