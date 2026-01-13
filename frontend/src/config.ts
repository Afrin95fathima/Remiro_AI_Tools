// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const config = {
  apiUrl: API_BASE_URL,
  endpoints: {
    dashboard: `${API_BASE_URL}/api`,
    resume: `${API_BASE_URL}/api/resume`,
    coverBuilder: `${API_BASE_URL}/api/cover-builder`,
    skillGap: `${API_BASE_URL}/api/skill-gap`,
    careerPath: `${API_BASE_URL}/api/career-path`,
    mockInterview: `${API_BASE_URL}/api/mock-interview`,
  },
}

export default config
