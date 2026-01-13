# Remiro AI - Career Development Platform

A comprehensive AI-powered career development platform featuring:
- **Resume Builder** - Create professional resumes with AI assistance
- **Cover Letter Builder** - Generate tailored cover letters
- **Skill Gap Analyzer** - Identify and bridge skill gaps
- **Career Path Generator** - Explore career trajectories
- **Mock Interview Practice** - Practice with AI-powered interviews

## 🌟 Features

- 🤖 AI-powered content generation using Google Gemini
- 📱 Responsive design for all devices
- 💾 Local data persistence
- 🎨 Modern, intuitive UI with Tailwind CSS
- 🚀 Fast development with Vite
- 📊 Real-time feedback and analysis

## 🛠️ Tech Stack

### Backend
- **Python 3.10+**
- **FastAPI** - Modern, fast web framework
- **LangChain** - AI agent orchestration
- **Google Gemini API** - AI content generation
- **Uvicorn** - ASGI server

### Frontend
- **React 18** with TypeScript
- **Vite** - Next generation frontend tooling
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Lucide React** - Beautiful icons

## 📋 Prerequisites

- **Python 3.10 or higher**
- **Node.js 16 or higher** and npm
- **Google Gemini API Key** (free at [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey))

## 🚀 Quick Start

### Option 1: Using Startup Scripts (Recommended)

#### Windows

**Backend:**
```powershell
cd backend
.\start.ps1
```

**Frontend:**
```powershell
cd frontend
.\start.ps1
```

#### Linux/Mac

**Backend:**
```bash
cd backend
chmod +x start.sh
./start.sh
```

**Frontend:**
```bash
cd frontend
chmod +x start.sh
./start.sh
```

### Option 2: Manual Setup

#### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Create virtual environment:**

Windows:
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Linux/Mac:
```bash
python3 -m venv venv
source venv/bin/activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Configure environment:**
```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your Google Gemini API key
# GOOGLE_API_KEY=your_actual_api_key_here
```

5. **Start the server:**
```bash
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

✅ Backend API: http://localhost:8000  
📚 API Docs: http://localhost:8000/docs

#### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment (optional):**
```bash
cp .env.example .env
# Edit .env if you need custom configuration
```

4. **Start development server:**
```bash
npm run dev
```

✅ Frontend App: http://localhost:3000

## 📁 Project Structure

```
Remiro tools(final)/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI application entry
│   │   ├── config.py            # Configuration & environment
│   │   └── routers/             # API endpoints
│   │       ├── dashboard.py
│   │       ├── resume_builder.py
│   │       ├── cover_builder.py
│   │       ├── skill_gap.py
│   │       ├── career_path.py
│   │       └── mock_interview.py
│   ├── downloads/               # Generated files
│   ├── requirements.txt         # Python dependencies
│   ├── .env.example            # Environment template
│   ├── start.ps1               # Windows startup script
│   └── start.sh                # Linux/Mac startup script
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── pages/             # Page components
│   │   │   ├── Dashboard.tsx
│   │   │   └── tools/         # Tool-specific pages
│   │   ├── App.tsx           # Main app component
│   │   └── main.tsx          # Entry point
│   ├── package.json          # Node dependencies
│   ├── vite.config.ts        # Vite configuration
│   ├── .env.example          # Environment template
│   ├── start.ps1             # Windows startup script
│   └── start.sh              # Linux/Mac startup script
├── .gitignore                # Git ignore rules
└── README.md                 # This file
```

## 🔌 API Endpoints

### Dashboard
- `GET /api/tools` - Get all available tools
- `GET /api/dashboard/stats` - Get dashboard statistics

### Resume Builder
- `POST /api/resume/create` - Create new resume
- `GET /api/resume/list` - List all resumes
- `GET /api/resume/{id}` - Get specific resume
- `PUT /api/resume/{id}` - Update resume
- `DELETE /api/resume/{id}` - Delete resume
- `POST /api/resume/{id}/export` - Export resume (PDF/DOCX)

### Cover Letter Builder
- `POST /api/cover-builder/create` - Create cover letter
- `GET /api/cover-builder/list` - List all cover letters
- `POST /api/cover-builder/{id}/ai-generate` - Generate AI content

### Skill Gap Analyzer
- `POST /api/skill-gap/analyze` - Analyze skill gaps
- `GET /api/skill-gap/recommendations/{id}` - Get learning recommendations

### Career Path Generator
- `POST /api/career-path/generate` - Generate career path
- `GET /api/career-path/{id}` - Get career path details

### Mock Interview
- `GET /api/mock-interview/roles` - Get available roles
- `GET /api/mock-interview/interview-types` - Get interview types
- `POST /api/mock-interview/start` - Start interview session
- `POST /api/mock-interview/evaluate` - Evaluate interview responses

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Required
GOOGLE_API_KEY=your_google_gemini_api_key

# Optional
HOST=0.0.0.0
PORT=8000
DEBUG=True
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Frontend Environment Variables

Create a `.env` file in the `frontend` directory (optional):

```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=Remiro AI
VITE_APP_VERSION=1.0.0
```

## 🐛 Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:8000 | xargs kill -9
```

**Module not found:**
```bash
# Ensure virtual environment is activated
pip install -r requirements.txt
```

**API Key errors:**
- Verify your `GOOGLE_API_KEY` in `.env`
- Get a free key from [Google AI Studio](https://makersuite.google.com/app/apikey)

### Frontend Issues

**Port already in use:**
- Vite will automatically try port 3001, 3002, etc.
- Or manually specify: `vite --port 3001`

**Module not found:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**API connection errors:**
- Ensure backend is running on port 8000
- Check CORS settings in backend `.env`

## 🎯 Usage Guide

### Creating a Resume
1. Navigate to Resume Builder
2. Fill in personal information
3. Add work experience, education, skills
4. Preview and download as PDF

### Generating a Cover Letter
1. Go to Cover Letter Builder
2. Enter job title and company
3. Optionally paste job description
4. Click "Generate" for AI-powered content
5. Edit, copy, or download

### Analyzing Skill Gaps
1. Open Skill Gap Analyzer
2. Enter current role and target role
3. List your current skills
4. Get personalized learning recommendations

### Mock Interview Practice
1. Select Mock Interview
2. Choose role, difficulty, and duration
3. Answer questions as they appear
4. Review detailed feedback and scores

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Google Gemini for AI capabilities
- FastAPI for the excellent backend framework
- React and Vite for modern frontend development
- Tailwind CSS for beautiful styling

## 📧 Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review API docs at http://localhost:8000/docs

---

**Built with ❤️ using AI and modern web technologies**

### Resume Builder
- `POST /api/resume/create` - Create a new resume
- `GET /api/resume/list` - List all resumes
- `GET /api/resume/{id}` - Get specific resume
- `PUT /api/resume/{id}` - Update resume
- `DELETE /api/resume/{id}` - Delete resume
- `POST /api/resume/{id}/ai-enhance` - AI enhancement
- `POST /api/resume/{id}/export` - Export resume

### Cover Letter Builder
- `POST /api/cover/create` - Create cover letter
- `GET /api/cover/list` - List cover letters
- `POST /api/cover/{id}/ai-generate` - AI-generate content

### Skill Gap Analyzer
- `POST /api/skill-gap/analyze` - Analyze skill gaps
- `GET /api/skill-gap/history` - Get analysis history
- `GET /api/skill-gap/roles/trending` - Get trending roles
- `GET /api/skill-gap/skills/in-demand` - Get in-demand skills

### Career Path Generator
- `POST /api/career-path/generate` - Generate career paths
- `GET /api/career-path/history` - Get generation history
- `GET /api/career-path/industries/list` - Get industries

### Mock Interview
- `POST /api/mock-interview/start` - Start interview session
- `GET /api/mock-interview/{id}` - Get session details
- `POST /api/mock-interview/{id}/respond` - Submit response
- `POST /api/mock-interview/{id}/complete` - Complete interview

## Integrating Reactive Resume

The Resume Builder is designed to integrate with the Reactive-Resume open source project in your workspace. To integrate:

1. The backend API endpoints are ready to handle resume data
2. Update the frontend Resume Builder page to use Reactive-Resume components
3. Configure API connections between Reactive-Resume and Remiro backend

## AI Agents Integration

The platform is designed to work with AI agents. Key integration points:

- Resume Builder: AI-powered content suggestions and ATS optimization
- Cover Letter: AI-generated personalized content
- Skill Gap: AI-powered skill analysis and learning recommendations
- Career Path: AI-driven career trajectory predictions
- Mock Interview: AI interview coach with real-time feedback

## Future Enhancements

- [ ] User authentication and authorization
- [ ] Database integration (PostgreSQL)
- [ ] AI agent implementation with LangChain
- [ ] Resume parsing and ATS optimization
- [ ] Video recording for mock interviews
- [ ] Learning platform integration
- [ ] Job board integration
- [ ] Analytics dashboard

## License

MIT License

## Support

For issues and questions, please create an issue in the repository.
