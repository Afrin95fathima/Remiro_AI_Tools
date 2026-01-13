import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import ResumeBuilder from './pages/tools/ResumeBuilder'
import CoverBuilder from './pages/tools/CoverBuilder'
import SkillGapAnalyzer from './pages/tools/SkillGapAnalyzer'
import CareerPathGenerator from './pages/tools/CareerPathGenerator'
import MockInterview from './pages/tools/MockInterview'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tools/resume-builder" element={<ResumeBuilder />} />
          <Route path="/tools/cover-builder" element={<CoverBuilder />} />
          <Route path="/tools/skill-gap" element={<SkillGapAnalyzer />} />
          <Route path="/tools/career-path" element={<CareerPathGenerator />} />
          <Route path="/tools/mock-interview" element={<MockInterview />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App
