import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

interface ToolCardProps {
  id: string
  name: string
  description: string
  icon: ReactNode
  route: string
  color: string
  stats?: {
    label: string
    value: string
  }
}

export default function ToolCard({ name, description, icon, route, color, stats }: ToolCardProps) {
  return (
    <Link
      to={route}
      className="group relative bg-slate-800/50 border border-slate-700 rounded-2xl p-6 hover:border-slate-600 transition-all duration-300 hover:shadow-xl hover:shadow-black/20 hover:-translate-y-1"
    >
      {/* Gradient Overlay on Hover */}
      <div 
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"
        style={{ background: `linear-gradient(135deg, ${color}, transparent)` }}
      />
      
      {/* Icon */}
      <div 
        className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
        style={{ backgroundColor: `${color}20`, color }}
      >
        {icon}
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-indigo-300 transition-colors">
        {name}
      </h3>
      <p className="text-slate-400 text-sm leading-relaxed mb-4">
        {description}
      </p>

      {/* Stats */}
      {stats && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs text-slate-500">{stats.label}:</span>
          <span className="text-sm font-medium text-white">{stats.value}</span>
        </div>
      )}

      {/* Action */}
      <div className="flex items-center text-sm font-medium text-indigo-400 group-hover:text-indigo-300 transition-colors">
        Open Tool
        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  )
}
