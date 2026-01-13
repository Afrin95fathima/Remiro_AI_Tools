import { useState, useEffect } from 'react'
import { Plus, FileText, Download, Edit2, Trash2, Eye, X, AlertCircle, CheckCircle, Save, ArrowLeft, Briefcase, GraduationCap, Code, Award } from 'lucide-react'
import axios from 'axios'

interface PersonalInfo {
  full_name: string
  email: string
  phone?: string
  location?: string
  linkedin?: string
  website?: string
  summary?: string
}

interface Experience {
  id?: string
  company: string
  position: string
  start_date: string
  end_date?: string
  current: boolean
  description: string
  highlights: string[]
}

interface Education {
  id?: string
  institution: string
  degree: string
  field_of_study: string
  start_date: string
  end_date?: string
  gpa?: string
  highlights: string[]
}

interface Skill {
  name: string
  level?: string
}

interface Project {
  id?: string
  name: string
  description: string
  technologies: string[]
  url?: string
}

interface Resume {
  id: string
  title: string
  template: string
  personal_info?: PersonalInfo | null
  experiences: Experience[]
  education: Education[]
  skills: Skill[]
  projects: Project[]
  certifications: string[]
  languages: string[]
  created_at: string
  updated_at: string
}

export default function ResumeBuilder() {
  const [resumes, setResumes] = useState<Resume[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingResume, setEditingResume] = useState<Resume | null>(null)
  const [previewResume, setPreviewResume] = useState<Resume | null>(null)
  const [newResumeTitle, setNewResumeTitle] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState('modern')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    fetchResumes()
  }, [])

  const fetchResumes = async () => {
    try {
      setError(null)
      const response = await axios.get('http://localhost:8000/api/resume/list')
      setResumes(response.data)
    } catch (error: any) {
      console.error('Error fetching resumes:', error)
      setError('Failed to load resumes. Please refresh the page.')
    }
  }

  const createResume = async () => {
    if (!newResumeTitle.trim()) {
      setError('Please enter a resume title')
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      
      const response = await axios.post('http://localhost:8000/api/resume/create', {
        title: newResumeTitle.trim(),
        template: selectedTemplate
      })
      
      console.log('Resume created:', response.data)
      
      setShowCreateModal(false)
      setNewResumeTitle('')
      setSelectedTemplate('modern')
      setSuccessMessage('Resume created successfully!')
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000)
      
      await fetchResumes()
    } catch (error: any) {
      console.error('Error creating resume:', error)
      setError(error.response?.data?.detail || 'Failed to create resume. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const deleteResume = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) {
      return
    }

    try {
      setError(null)
      await axios.delete(`http://localhost:8000/api/resume/${id}`)
      setSuccessMessage('Resume deleted successfully!')
      setTimeout(() => setSuccessMessage(null), 3000)
      await fetchResumes()
    } catch (error: any) {
      console.error('Error deleting resume:', error)
      setError(error.response?.data?.detail || 'Failed to delete resume. Please try again.')
    }
  }

  const handleModalClose = () => {
    setShowCreateModal(false)
    setNewResumeTitle('')
    setSelectedTemplate('modern')
    setError(null)
  }

  const startEditing = async (resumeId: string) => {
    try {
      setError(null)
      const response = await axios.get(`http://localhost:8000/api/resume/${resumeId}`)
      setEditingResume(response.data)
    } catch (error: any) {
      console.error('Error fetching resume:', error)
      setError('Failed to load resume for editing.')
    }
  }

  const saveResume = async () => {
    if (!editingResume) return

    try {
      setIsLoading(true)
      setError(null)
      
      await axios.put(`http://localhost:8000/api/resume/${editingResume.id}`, editingResume)
      
      setSuccessMessage('Resume updated successfully!')
      setTimeout(() => setSuccessMessage(null), 3000)
      
      setEditingResume(null)
      await fetchResumes()
    } catch (error: any) {
      console.error('Error updating resume:', error)
      setError(error.response?.data?.detail || 'Failed to update resume. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const cancelEditing = () => {
    setEditingResume(null)
    setError(null)
  }

  const previewResumeById = async (resumeId: string) => {
    try {
      setError(null)
      const response = await axios.get(`http://localhost:8000/api/resume/${resumeId}`)
      setPreviewResume(response.data)
    } catch (error: any) {
      console.error('Error fetching resume:', error)
      setError('Failed to load resume for preview.')
    }
  }

  const downloadResume = async (resumeId: string, format: string = 'pdf') => {
    try {
      setError(null)
      setSuccessMessage(`Preparing ${format.toUpperCase()} download...`)
      
      const response = await axios.post(
        `http://localhost:8000/api/resume/${resumeId}/export?format=${format}`,
        {},
        {
          responseType: 'blob',
          headers: {
            'Accept': 'application/pdf'
          }
        }
      )
      
      // Handle the blob directly
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      
      // Try to get filename from content-disposition if possible
      const contentDisposition = response.headers['content-disposition']
      let filename = `resume_${resumeId}.pdf`
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename=(.+)/)
        if (filenameMatch && filenameMatch.length > 1) {
          filename = filenameMatch[1].replace(/["']/g, '')
        }
      }
      
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      }, 100)
      
      setSuccessMessage(`Resume downloaded successfully!`)
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (error: any) {
      console.error('Error exporting resume:', error)
      setError('Failed to export resume. Please try again.')
    }
  }

  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    if (!editingResume) return
    setEditingResume({
      ...editingResume,
      personal_info: {
        ...(editingResume.personal_info || {
          full_name: '',
          email: ''
        }),
        [field]: value
      }
    })
  }

  const addExperience = () => {
    if (!editingResume) return
    setEditingResume({
      ...editingResume,
      experiences: [
        ...editingResume.experiences,
        {
          id: Date.now().toString(),
          company: '',
          position: '',
          start_date: '',
          end_date: '',
          current: false,
          description: '',
          highlights: []
        }
      ]
    })
  }

  const updateExperience = (index: number, field: keyof Experience, value: any) => {
    if (!editingResume) return
    const updated = [...editingResume.experiences]
    updated[index] = { ...updated[index], [field]: value }
    setEditingResume({ ...editingResume, experiences: updated })
  }

  const removeExperience = (index: number) => {
    if (!editingResume) return
    setEditingResume({
      ...editingResume,
      experiences: editingResume.experiences.filter((_, i) => i !== index)
    })
  }

  const addEducation = () => {
    if (!editingResume) return
    setEditingResume({
      ...editingResume,
      education: [
        ...editingResume.education,
        {
          id: Date.now().toString(),
          institution: '',
          degree: '',
          field_of_study: '',
          start_date: '',
          end_date: '',
          gpa: '',
          highlights: []
        }
      ]
    })
  }

  const updateEducation = (index: number, field: keyof Education, value: any) => {
    if (!editingResume) return
    const updated = [...editingResume.education]
    updated[index] = { ...updated[index], [field]: value }
    setEditingResume({ ...editingResume, education: updated })
  }

  const removeEducation = (index: number) => {
    if (!editingResume) return
    setEditingResume({
      ...editingResume,
      education: editingResume.education.filter((_, i) => i !== index)
    })
  }

  const addSkill = () => {
    if (!editingResume) return
    const skillName = prompt('Enter skill name:')
    if (skillName) {
      setEditingResume({
        ...editingResume,
        skills: [...editingResume.skills, { name: skillName, level: 'intermediate' }]
      })
    }
  }

  const removeSkill = (index: number) => {
    if (!editingResume) return
    setEditingResume({
      ...editingResume,
      skills: editingResume.skills.filter((_, i) => i !== index)
    })
  }

  const addProject = () => {
    if (!editingResume) return
    setEditingResume({
      ...editingResume,
      projects: [
        ...editingResume.projects,
        {
          id: Date.now().toString(),
          name: '',
          description: '',
          technologies: [],
          url: ''
        }
      ]
    })
  }

  const updateProject = (index: number, field: keyof Project, value: any) => {
    if (!editingResume) return
    const updated = [...editingResume.projects]
    updated[index] = { ...updated[index], [field]: value }
    setEditingResume({ ...editingResume, projects: updated })
  }

  const removeProject = (index: number) => {
    if (!editingResume) return
    setEditingResume({
      ...editingResume,
      projects: editingResume.projects.filter((_, i) => i !== index)
    })
  }

  // If editing a resume, show the editor
  if (editingResume) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Success Message */}
        {successMessage && (
          <div className="fixed top-4 right-4 z-50 animate-fade-in">
            <div className="bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3">
              <CheckCircle className="w-5 h-5" />
              {successMessage}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/50 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">{error}</div>
            <button onClick={() => setError(null)} className="text-red-200 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={cancelEditing}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">{editingResume.title}</h1>
              <p className="text-slate-400 text-sm">Template: {editingResume.template}</p>
            </div>
          </div>
          <button
            onClick={saveResume}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white rounded-lg font-medium transition-colors shadow-lg"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Resume
              </>
            )}
          </button>
        </div>

        {/* Personal Information */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            Personal Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Full Name *</label>
              <input
                type="text"
                value={editingResume.personal_info?.full_name || ''}
                onChange={(e) => updatePersonalInfo('full_name', e.target.value)}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email *</label>
              <input
                type="email"
                value={editingResume.personal_info?.email || ''}
                onChange={(e) => updatePersonalInfo('email', e.target.value)}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="john@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Phone</label>
              <input
                type="tel"
                value={editingResume.personal_info?.phone || ''}
                onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="+1 (555) 000-0000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Location</label>
              <input
                type="text"
                value={editingResume.personal_info?.location || ''}
                onChange={(e) => updatePersonalInfo('location', e.target.value)}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="San Francisco, CA"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">LinkedIn</label>
              <input
                type="url"
                value={editingResume.personal_info?.linkedin || ''}
                onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="linkedin.com/in/johndoe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Website</label>
              <input
                type="url"
                value={editingResume.personal_info?.website || ''}
                onChange={(e) => updatePersonalInfo('website', e.target.value)}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="johndoe.com"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">Professional Summary</label>
              <textarea
                value={editingResume.personal_info?.summary || ''}
                onChange={(e) => updatePersonalInfo('summary', e.target.value)}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={3}
                placeholder="Brief professional summary..."
              />
            </div>
          </div>
        </div>

        {/* Experience Section */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-400" />
              Work Experience
            </h2>
            <button
              onClick={addExperience}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Experience
            </button>
          </div>
          <div className="space-y-4">
            {editingResume.experiences.map((exp, index) => (
              <div key={exp.id || index} className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-sm font-semibold text-slate-300">Experience #{index + 1}</h3>
                  <button
                    onClick={() => removeExperience(index)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(index, 'company', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="Company name"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={exp.position}
                      onChange={(e) => updateExperience(index, 'position', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="Position/Title"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={exp.start_date}
                      onChange={(e) => updateExperience(index, 'start_date', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="Start date (e.g., Jan 2020)"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={exp.end_date || ''}
                      onChange={(e) => updateExperience(index, 'end_date', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="End date (or 'Present')"
                      disabled={exp.current}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="flex items-center gap-2 text-sm text-slate-300">
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={(e) => updateExperience(index, 'current', e.target.checked)}
                        className="rounded"
                      />
                      Currently working here
                    </label>
                  </div>
                  <div className="md:col-span-2">
                    <textarea
                      value={exp.description}
                      onChange={(e) => updateExperience(index, 'description', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      rows={3}
                      placeholder="Job description and achievements..."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-400 mb-2">Key Highlights (one per line)</label>
                    <textarea
                      value={exp.highlights.join('\n')}
                      onChange={(e) => updateExperience(index, 'highlights', e.target.value.split('\n').filter(h => h.trim()))}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm font-mono"
                      rows={2}
                      placeholder="Developed new feature..."
                    />
                  </div>
                </div>
              </div>
            ))}
            {editingResume.experiences.length === 0 && (
              <p className="text-slate-400 text-sm text-center py-4">No experience added yet</p>
            )}
          </div>
        </div>

        {/* Education Section */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
              Education
            </h2>
            <button
              onClick={addEducation}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Education
            </button>
          </div>
          <div className="space-y-4">
            {editingResume.education.map((edu, index) => (
              <div key={edu.id || index} className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-sm font-semibold text-slate-300">Education #{index + 1}</h3>
                  <button
                    onClick={() => removeEducation(index)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="Institution name"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="Degree (e.g., Bachelor's)"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={edu.field_of_study}
                      onChange={(e) => updateEducation(index, 'field_of_study', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="Field of study"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={edu.gpa || ''}
                      onChange={(e) => updateEducation(index, 'gpa', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="GPA (optional)"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={edu.start_date}
                      onChange={(e) => updateEducation(index, 'start_date', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="Start date"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={edu.end_date || ''}
                      onChange={(e) => updateEducation(index, 'end_date', e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                      placeholder="End date"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-400 mb-2">Key Highlights (one per line)</label>
                    <textarea
                      value={edu.highlights.join('\n')}
                      onChange={(e) => updateEducation(index, 'highlights', e.target.value.split('\n').filter(h => h.trim()))}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm font-mono"
                      rows={2}
                      placeholder="Honors, relevant coursework, etc."
                    />
                  </div>
                </div>
              </div>
            ))}
            {editingResume.education.length === 0 && (
              <p className="text-slate-400 text-sm text-center py-4">No education added yet</p>
            )}
          </div>
        </div>

        {/* Skills Section */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Code className="w-5 h-5 text-indigo-400" />
              Skills
            </h2>
            <button
              onClick={addSkill}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Skill
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {editingResume.skills.map((skill, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-3 py-2 bg-indigo-500/20 border border-indigo-500/30 rounded-lg text-indigo-200"
              >
                <span className="text-sm">{skill.name}</span>
                <button
                  onClick={() => removeSkill(index)}
                  className="text-indigo-300 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {editingResume.skills.length === 0 && (
              <p className="text-slate-400 text-sm py-2">No skills added yet</p>
            )}
          </div>
        </div>

        {/* Projects Section */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              Projects
            </h2>
            <button
              onClick={addProject}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Project
            </button>
          </div>
          <div className="space-y-4">
            {editingResume.projects.map((project, index) => (
              <div key={project.id || index} className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-sm font-semibold text-slate-300">Project #{index + 1}</h3>
                  <button
                    onClick={() => removeProject(index)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={project.name}
                    onChange={(e) => updateProject(index, 'name', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                    placeholder="Project name"
                  />
                  <input
                    type="url"
                    value={project.url || ''}
                    onChange={(e) => updateProject(index, 'url', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                    placeholder="Project URL (optional)"
                  />
                  <textarea
                    value={project.description}
                    onChange={(e) => updateProject(index, 'description', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                    rows={2}
                    placeholder="Project description..."
                  />
                  <input
                    type="text"
                    value={project.technologies.join(', ')}
                    onChange={(e) => updateProject(index, 'technologies', e.target.value.split(',').map(t => t.trim()))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm"
                    placeholder="Technologies (comma-separated)"
                  />
                </div>
              </div>
            ))}
            {editingResume.projects.length === 0 && (
              <p className="text-slate-400 text-sm text-center py-4">No projects added yet</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Success Message */}
      {successMessage && (
        <div className="fixed top-4 right-4 z-50 animate-fade-in">
          <div className="bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3">
            <CheckCircle className="w-5 h-5" />
            {successMessage}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/50 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1">{error}</div>
          <button onClick={() => setError(null)} className="text-red-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Resume Builder</h1>
          <p className="text-slate-400">
            Create professional resumes with AI-powered suggestions
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-indigo-500/50"
        >
          <Plus className="w-5 h-5" />
          New Resume
        </button>
      </div>

      {/* Integration Notice */}
      <div className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 border border-indigo-500/30 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-indigo-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Reactive Resume Integration Ready
            </h3>
            <p className="text-slate-300 mb-4">
              This Resume Builder is ready to integrate with the Reactive-Resume open source project 
              in your workspace. The backend API endpoints are set up to handle resume creation, 
              editing, and export functionality.
            </p>
            <div className="flex flex-wrap gap-3">
              <div className="px-3 py-1.5 bg-slate-800 rounded-lg text-sm text-slate-300">
                ✓ API Endpoints Ready
              </div>
              <div className="px-3 py-1.5 bg-slate-800 rounded-lg text-sm text-slate-300">
                ✓ Template System
              </div>
              <div className="px-3 py-1.5 bg-slate-800 rounded-lg text-sm text-slate-300">
                ✓ AI Enhancement Hooks
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resumes List */}
      {resumes.length === 0 ? (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-12 text-center">
          <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No resumes yet</h3>
          <p className="text-slate-400 mb-6">
            Create your first resume to get started
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            Create Resume
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all hover:shadow-xl"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-1">{resume.title}</h3>
                  <p className="text-sm text-slate-400">Template: {resume.template}</p>
                </div>
                <div className="w-10 h-10 bg-indigo-500/20 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-indigo-400" />
                </div>
              </div>

              <div className="text-xs text-slate-500 mb-4">
                Updated {new Date(resume.updated_at).toLocaleDateString()}
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => startEditing(resume.id)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
                <button 
                  onClick={() => previewResumeById(resume.id)}
                  className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                  title="Preview"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => downloadResume(resume.id, 'pdf')}
                  className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteResume(resume.id)}
                  className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleModalClose()
            }
          }}
        >
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">Create New Resume</h3>
              <button 
                onClick={handleModalClose}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Resume Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={newResumeTitle}
                  onChange={(e) => {
                    setNewResumeTitle(e.target.value)
                    setError(null)
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !isLoading) {
                      createResume()
                    }
                  }}
                  placeholder="e.g., Software Engineer Resume"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  disabled={isLoading}
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Template
                </label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  disabled={isLoading}
                >
                  <option value="modern">Modern</option>
                  <option value="professional">Professional</option>
                  <option value="creative">Creative</option>
                  <option value="minimal">Minimal</option>
                  <option value="executive">Executive</option>
                </select>
              </div>

              {error && (
                <div className="bg-red-900/50 border border-red-500/50 text-red-200 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleModalClose}
                className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-medium"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                onClick={createResume}
                disabled={isLoading}
                className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Create Resume
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewResume && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in overflow-y-auto p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setPreviewResume(null)
            }
          }}
        >
          <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-4xl w-full my-8 shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-700">
              <div>
                <h3 className="text-2xl font-bold text-white">{previewResume.title}</h3>
                <p className="text-sm text-slate-400 mt-1">Template: {previewResume.template}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => downloadResume(previewResume.id, 'pdf')}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export PDF
                </button>
                <button 
                  onClick={() => setPreviewResume(null)}
                  className="text-slate-400 hover:text-white transition-colors p-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Resume Content */}
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              {/* Personal Info */}
              {previewResume.personal_info && (
                <div className="bg-gradient-to-r from-indigo-900/30 to-purple-900/30 rounded-xl p-6 border border-indigo-500/20">
                  <h2 className="text-3xl font-bold text-white mb-2">
                    {previewResume.personal_info.full_name}
                  </h2>
                  <div className="flex flex-wrap gap-4 text-slate-300 text-sm">
                    {previewResume.personal_info.email && (
                      <span>📧 {previewResume.personal_info.email}</span>
                    )}
                    {previewResume.personal_info.phone && (
                      <span>📱 {previewResume.personal_info.phone}</span>
                    )}
                    {previewResume.personal_info.location && (
                      <span>📍 {previewResume.personal_info.location}</span>
                    )}
                  </div>
                  {previewResume.personal_info.linkedin && (
                    <div className="mt-2 text-sm text-indigo-300">
                      🔗 {previewResume.personal_info.linkedin}
                    </div>
                  )}
                  {previewResume.personal_info.summary && (
                    <p className="mt-4 text-slate-300 leading-relaxed">
                      {previewResume.personal_info.summary}
                    </p>
                  )}
                </div>
              )}

              {/* Experience */}
              {previewResume.experiences.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-indigo-400" />
                    Work Experience
                  </h3>
                  <div className="space-y-4">
                    {previewResume.experiences.map((exp, index) => (
                      <div key={index} className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="text-lg font-semibold text-white">{exp.position}</h4>
                            <p className="text-indigo-300">{exp.company}</p>
                          </div>
                          <span className="text-sm text-slate-400">
                            {exp.start_date} - {exp.current ? 'Present' : exp.end_date}
                          </span>
                        </div>
                        {exp.description && (
                          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                            {exp.description}
                          </p>
                        )}
                        {exp.highlights.length > 0 && (
                          <ul className="mt-2 space-y-1">
                            {exp.highlights.map((highlight, i) => (
                              <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                                <span className="text-indigo-400">•</span>
                                <span>{highlight}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {previewResume.education.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-indigo-400" />
                    Education
                  </h3>
                  <div className="space-y-4">
                    {previewResume.education.map((edu, index) => (
                      <div key={index} className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="text-lg font-semibold text-white">{edu.degree}</h4>
                            <p className="text-indigo-300">{edu.institution}</p>
                            <p className="text-sm text-slate-400">{edu.field_of_study}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm text-slate-400 block">
                              {edu.start_date} - {edu.end_date}
                            </span>
                            {edu.gpa && (
                              <span className="text-sm text-slate-400">GPA: {edu.gpa}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Skills */}
              {previewResume.skills.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Code className="w-5 h-5 text-indigo-400" />
                    Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {previewResume.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-2 bg-indigo-500/20 border border-indigo-500/30 rounded-lg text-indigo-200 text-sm"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              {previewResume.projects.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-400" />
                    Projects
                  </h3>
                  <div className="space-y-4">
                    {previewResume.projects.map((project, index) => (
                      <div key={index} className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                        <h4 className="text-lg font-semibold text-white mb-2">{project.name}</h4>
                        {project.url && (
                          <a 
                            href={project.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-indigo-300 hover:text-indigo-200 mb-2 inline-block"
                          >
                            🔗 {project.url}
                          </a>
                        )}
                        <p className="text-slate-300 text-sm leading-relaxed mb-2">
                          {project.description}
                        </p>
                        {project.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {project.technologies.map((tech, i) => (
                              <span
                                key={i}
                                className="px-2 py-1 bg-slate-800 rounded text-xs text-slate-300"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {!previewResume.personal_info && 
               previewResume.experiences.length === 0 && 
               previewResume.education.length === 0 && 
               previewResume.skills.length === 0 && 
               previewResume.projects.length === 0 && (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">This resume is empty. Click Edit to add content.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
