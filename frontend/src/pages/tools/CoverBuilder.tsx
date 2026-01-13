import { useState } from 'react'
import { Mail, Sparkles, FileText, Download, Copy, Edit2, Check } from 'lucide-react'

export default function CoverBuilder() {
  const [jobTitle, setJobTitle] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState<any>(null)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [editableContent, setEditableContent] = useState({
    opening: '',
    body: [] as string[],
    closing: ''
  })
  const [yourName, setYourName] = useState('')
  const [yourEmail, setYourEmail] = useState('')
  const [yourPhone, setYourPhone] = useState('')
  const [copySuccess, setCopySuccess] = useState(false)

  const handleGenerate = async () => {
    setGenerating(true)
    setError('')
    
    try {
      // Step 1: Create a cover letter
      const createResponse = await fetch('http://localhost:8000/api/cover-builder/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: `Cover Letter for ${jobTitle}`,
          job_title: jobTitle,
          company_name: companyName,
          template: 'professional'
        }),
      })

      if (!createResponse.ok) {
        throw new Error('Failed to create cover letter')
      }

      const coverData = await createResponse.json()
      const coverId = coverData.id

      // Step 2: Generate AI content
      const generateResponse = await fetch(
        `http://localhost:8000/api/cover-builder/${coverId}/ai-generate?job_description=${encodeURIComponent(jobDescription)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      if (!generateResponse.ok) {
        throw new Error('Failed to generate cover letter')
      }

      const generatedData = await generateResponse.json()
      setGeneratedContent(generatedData.generated_content)
      setEditableContent({
        opening: generatedData.generated_content.opening_paragraph,
        body: generatedData.generated_content.body_paragraphs,
        closing: generatedData.generated_content.closing_paragraph
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate cover letter')
      console.error('Error generating cover letter:', err)
    } finally {
      setGenerating(false)
    }
  }

  const handleEdit = () => {
    if (!isEditing) {
      setEditableContent({
        opening: generatedContent.opening_paragraph,
        body: generatedContent.body_paragraphs,
        closing: generatedContent.closing_paragraph
      })
    }
    setIsEditing(!isEditing)
  }

  const handleSaveEdit = () => {
    setGeneratedContent({
      opening_paragraph: editableContent.opening,
      body_paragraphs: editableContent.body,
      closing_paragraph: editableContent.closing
    })
    setIsEditing(false)
  }

  const handleCopy = async () => {
    const fullText = `${yourName || '[Your Name]'}
${yourEmail || '[Your Email]'}
${yourPhone || '[Your Phone]'}
${new Date().toLocaleDateString()}

Hiring Manager
${companyName}
[Company Address]

Dear Hiring Manager,

${generatedContent.opening_paragraph}

${generatedContent.body_paragraphs.join('\n\n')}

${generatedContent.closing_paragraph}

Sincerely,
${yourName || '[Your Name]'}`

    try {
      await navigator.clipboard.writeText(fullText)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleDownload = () => {
    const fullText = `${yourName || '[Your Name]'}
${yourEmail || '[Your Email]'}
${yourPhone || '[Your Phone]'}
${new Date().toLocaleDateString()}

Hiring Manager
${companyName}
[Company Address]

Dear Hiring Manager,

${generatedContent.opening_paragraph}

${generatedContent.body_paragraphs.join('\n\n')}

${generatedContent.closing_paragraph}

Sincerely,
${yourName || '[Your Name]'}`

    const blob = new Blob([fullText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Cover_Letter_${jobTitle.replace(/\s+/g, '_')}_${companyName.replace(/\s+/g, '_')}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Cover Letter Builder</h1>
        <p className="text-slate-400">
          Generate compelling cover letters tailored to your target job
        </p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 space-y-6">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-400" />
            Job Details
          </h2>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Job Title
            </label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Senior Software Engineer"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Company Name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., Tech Corp"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Job Description (Optional)
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={6}
              placeholder="Paste the job description here for better AI-generated content..."
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {error && (
            <div className="p-4 bg-red-900/30 border border-red-500/50 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={!jobTitle || !companyName || generating}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
          >
            {generating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Generating with AI...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Cover Letter
              </>
            )}
          </button>
        </div>

        {/* Preview Section */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Mail className="w-6 h-6 text-green-400" />
              Preview
            </h2>
            
            {generatedContent && (
              <div className="flex items-center gap-2">
                <button
                  onClick={isEditing ? handleSaveEdit : handleEdit}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {isEditing ? (
                    <>
                      <Check className="w-4 h-4" />
                      Save
                    </>
                  ) : (
                    <>
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </>
                  )}
                </button>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {copySuccess ? (
                    <>
                      <Check className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg p-8 min-h-[600px] text-gray-900">
            <div className="space-y-6">
              <div className="text-sm text-gray-600">
                <input
                  type="text"
                  value={yourName}
                  onChange={(e) => setYourName(e.target.value)}
                  placeholder="[Your Name]"
                  className="w-full mb-1 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="email"
                  value={yourEmail}
                  onChange={(e) => setYourEmail(e.target.value)}
                  placeholder="[Your Email]"
                  className="w-full mb-1 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="tel"
                  value={yourPhone}
                  onChange={(e) => setYourPhone(e.target.value)}
                  placeholder="[Your Phone]"
                  className="w-full mb-1 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {new Date().toLocaleDateString()}
              </div>

              <div className="text-sm text-gray-600">
                Hiring Manager<br />
                {companyName || '[Company Name]'}<br />
                [Company Address]
              </div>

              <div>
                <p className="font-semibold mb-2">Dear Hiring Manager,</p>
                {generating ? (
                  <p className="text-sm text-gray-600 leading-relaxed italic">
                    AI is generating your personalized cover letter...
                  </p>
                ) : generatedContent ? (
                  isEditing ? (
                    <div className="space-y-4">
                      <textarea
                        value={editableContent.opening}
                        onChange={(e) => setEditableContent({...editableContent, opening: e.target.value})}
                        className="w-full p-3 text-sm text-gray-600 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        rows={3}
                      />
                      {editableContent.body.map((paragraph, index) => (
                        <textarea
                          key={index}
                          value={paragraph}
                          onChange={(e) => {
                            const newBody = [...editableContent.body]
                            newBody[index] = e.target.value
                            setEditableContent({...editableContent, body: newBody})
                          }}
                          className="w-full p-3 text-sm text-gray-600 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          rows={3}
                        />
                      ))}
                      <textarea
                        value={editableContent.closing}
                        onChange={(e) => setEditableContent({...editableContent, closing: e.target.value})}
                        className="w-full p-3 text-sm text-gray-600 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        rows={3}
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                      <span className="block mb-4">{generatedContent.opening_paragraph}</span>
                      {generatedContent.body_paragraphs.map((paragraph: string, index: number) => (
                        <span key={index} className="block mb-4">{paragraph}</span>
                      ))}
                      <span className="block mb-4">{generatedContent.closing_paragraph}</span>
                      <span className="block mt-6">Sincerely,<br />{yourName || '[Your Name]'}</span>
                    </p>
                  )
                ) : (
                  <p className="text-sm text-gray-600 leading-relaxed italic">
                    Enter job details and click "Generate" to create your AI-powered cover letter.
                    The letter will be tailored to the job requirements and highlight your relevant experience.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Features */}
      <div className="bg-gradient-to-r from-green-900/30 to-emerald-900/30 border border-green-500/30 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-green-400" />
          AI-Powered Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 bg-green-400 rounded-full mt-2"></div>
            <p className="text-slate-300 text-sm">
              Tailors content to match job requirements
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 bg-green-400 rounded-full mt-2"></div>
            <p className="text-slate-300 text-sm">
              Highlights relevant skills and experience
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 bg-green-400 rounded-full mt-2"></div>
            <p className="text-slate-300 text-sm">
              Professional tone and structure
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
