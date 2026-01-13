# DCAx - Enterprise Debt Collection Platform

## Overview
DCAx is an AI-powered debt collection management platform utilizing an Enterprise Decision Intelligence Stack.

**Key Features:**
- AI/ML Decision Engine (XGBoost, Survival Analysis, RL)
- Automated Case Workflow & SLA Watchdog
- Agent Desktop & Audit Logging

## Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- Git

### 1. Backend Setup
1. **Navigate to backend**: `cd backend`
2. **Create Virtual Environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```
3. **Install Dependencies** (Pinned & CPU-Optimized):
   ```bash
   pip install -r requirements.txt
   ```
4. **Configuration**:
   Copy the example environment file:
   ```bash
   cp .env.example .env
   # Edit .env if needed (default sqlite:///./dcax.db works out of box)
   ```
5. **Initialize Database**:
   ```bash
   python -m backend.init_db
   ```
6. **Run Server**:
   ```bash
   uvicorn backend.app.main:app --reload
   ```
   API Docs: http://localhost:8000/docs

### 2. Frontend Setup
1. **Navigate to frontend**: `cd frontend`
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Run Dev Server**:
   ```bash
   npm run dev
   ```
   App: http://localhost:5173

## Testing & Verification
- **Run Backend Tests**: `pytest`
- **End-to-End Verify**: `python -m backend.tests.verify_end_to_end`

## Troubleshooting
- **Missing torch/numpy?**: Ensure you are using Python 3.10+.
- **Database Errors?**: Delete `backend/dcax.db` and re-run `python -m backend.init_db`.
- **Port Conflict?**: Change ports in `uvicorn` command or `vite.config.js`.

## Architecture Note
This project uses **CPU-only PyTorch** and simulated environment logic for hackathon compatibility.
