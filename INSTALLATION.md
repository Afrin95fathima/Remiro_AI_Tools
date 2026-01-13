# Installation Guide

## Table of Contents
- [System Requirements](#system-requirements)
- [Windows Setup](#windows-setup)
- [Linux Setup](#linux-setup)
- [macOS Setup](#macos-setup)
- [Docker Setup](#docker-setup-optional)
- [Common Issues](#common-issues)

## System Requirements

- **Python**: 3.10 or higher
- **Node.js**: 16.x or higher
- **npm**: 8.x or higher
- **Git**: Latest version
- **RAM**: Minimum 4GB
- **Disk Space**: Minimum 1GB free

## Windows Setup

### 1. Install Prerequisites

**Python:**
- Download from [python.org](https://www.python.org/downloads/)
- During installation, check "Add Python to PATH"
- Verify: `python --version`

**Node.js:**
- Download from [nodejs.org](https://nodejs.org/)
- Install LTS version
- Verify: `node --version` and `npm --version`

### 2. Clone Repository

```powershell
git clone https://github.com/yourusername/remiro-ai.git
cd remiro-ai
```

### 3. Setup Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Edit .env and add your Google API key
```

### 4. Setup Frontend

```powershell
cd ..\frontend
npm install
copy .env.example .env
```

### 5. Run Application

**Terminal 1 (Backend):**
```powershell
cd backend
.\start.ps1
```

**Terminal 2 (Frontend):**
```powershell
cd frontend
.\start.ps1
```

## Linux Setup

### 1. Install Prerequisites

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install python3.10 python3-pip python3-venv nodejs npm git
```

**Fedora/RHEL:**
```bash
sudo dnf install python3.10 python3-pip nodejs npm git
```

**Arch Linux:**
```bash
sudo pacman -S python python-pip nodejs npm git
```

### 2. Clone Repository

```bash
git clone https://github.com/yourusername/remiro-ai.git
cd remiro-ai
```

### 3. Setup Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env: nano .env or vim .env
```

### 4. Setup Frontend

```bash
cd ../frontend
npm install
cp .env.example .env
```

### 5. Make Scripts Executable

```bash
chmod +x backend/start.sh
chmod +x frontend/start.sh
```

### 6. Run Application

**Terminal 1 (Backend):**
```bash
cd backend
./start.sh
```

**Terminal 2 (Frontend):**
```bash
cd frontend
./start.sh
```

## macOS Setup

### 1. Install Prerequisites

**Using Homebrew:**
```bash
# Install Homebrew if not installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install prerequisites
brew install python@3.10 node git
```

### 2. Clone Repository

```bash
git clone https://github.com/yourusername/remiro-ai.git
cd remiro-ai
```

### 3. Setup Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env: nano .env
```

### 4. Setup Frontend

```bash
cd ../frontend
npm install
cp .env.example .env
```

### 5. Make Scripts Executable

```bash
chmod +x backend/start.sh
chmod +x frontend/start.sh
```

### 6. Run Application

**Terminal 1 (Backend):**
```bash
cd backend
./start.sh
```

**Terminal 2 (Frontend):**
```bash
cd frontend
./start.sh
```

## Docker Setup (Optional)

Coming soon...

## Common Issues

### Python Command Not Found

**Windows:** Use `python` instead of `python3`  
**Linux/Mac:** Use `python3` instead of `python`

### Permission Denied (Linux/Mac)

```bash
chmod +x start.sh
```

### Port Already in Use

**Backend (Port 8000):**
```bash
# Linux/Mac
lsof -ti:8000 | xargs kill -9

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

**Frontend (Port 3000):**
Frontend will automatically use next available port (3001, 3002, etc.)

### Module Not Found Errors

**Backend:**
```bash
pip install -r requirements.txt
```

**Frontend:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Virtual Environment Issues (Windows)

If activation fails:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### npm Install Fails

Try using npm with legacy peer deps:
```bash
npm install --legacy-peer-deps
```

### API Connection Errors

1. Verify backend is running on http://localhost:8000
2. Check `.env` file in frontend has correct API URL
3. Ensure no firewall blocking localhost connections

## Getting Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add to `backend/.env`:
   ```
   GOOGLE_API_KEY=your_actual_key_here
   ```

## Verification

After setup, verify everything works:

1. **Backend Health Check:**
   - Open http://localhost:8000/health
   - Should see: `{"status": "healthy"}`

2. **API Documentation:**
   - Open http://localhost:8000/docs
   - Should see interactive API documentation

3. **Frontend:**
   - Open http://localhost:3000
   - Should see the Remiro AI dashboard

## Next Steps

- Read the [README.md](README.md) for usage guide
- Check [API documentation](http://localhost:8000/docs)
- Explore the features!

## Support

If you encounter issues not covered here:
1. Check existing GitHub issues
2. Create a new issue with:
   - Your OS and versions
   - Error messages
   - Steps to reproduce

---

Happy coding! 🚀
