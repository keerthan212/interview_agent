# AI Interview Agent

An intelligent interview agent that conducts technical and general interviews using AI-powered question generation and evaluation. The system uses advanced AI models, vector databases, and modern web technologies to provide a comprehensive interview experience.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
- [Troubleshooting](#troubleshooting)
- [Project Requirements](#project-requirements)

## ✨ Features

- 🤖 **AI-Powered Questions**: Uses OpenAI GPT-4o-mini with LangChain for structured AI workflows and intelligent question generation
- 📊 **Smart Evaluation**: AI evaluates answers with detailed feedback and scoring using LangChain's structured output parsing
- 🗄️ **Vector Database**: ChromaDB stores question/answer embeddings for similarity search to avoid duplicate questions
- 💾 **Supabase Database**: PostgreSQL-based database for persistent candidate data storage
- 🎯 **Customizable**: Set role and difficulty level (easy, medium, hard) for tailored interview experiences
- 🔄 **Fallback System**: Works without API key using a curated question pool (10 questions per difficulty level per role type)
- 🔍 **Similarity Search**: Automatically searches for similar questions to prevent repetition
- 📈 **Interview History**: Tracks all questions and answers for comprehensive interview records

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **AI Models**: OpenAI GPT-4o-mini
- **AI Framework**: LangChain for structured AI workflows
- **Vector Database**: ChromaDB for embeddings storage
- **Database**: Supabase (PostgreSQL)
- **Server**: Uvicorn ASGI server

### Frontend
- **Framework**: React 19
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Styling**: CSS

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

1. **Python 3.11+** - [Download Python](https://www.python.org/downloads/)
2. **Node.js 18+** - [Download Node.js](https://nodejs.org/)
3. **OpenAI API Key** - [Get API Key](https://platform.openai.com/api-keys)
4. **Supabase Account** - [Sign up for free](https://supabase.com) (free tier available)

## 🚀 Installation

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd interview-agent/backend
   ```

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   - **Windows:**
     ```bash
     venv\Scripts\activate
     ```
   - **Linux/Mac:**
     ```bash
     source venv/bin/activate
     ```

4. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

   This installs:
   - `fastapi` - Web framework
   - `uvicorn` - ASGI server
   - `langchain` & `langchain-openai` - AI workflow framework
   - `chromadb` - Vector database
   - `supabase` - Database client
   - `openai` - OpenAI API client
   - `pydantic` - Data validation
   - `python-dotenv` - Environment variable management

5. **Set up environment variables:**
   - Create a `.env` file in the `backend` directory
   - Add the following variables:
     ```env
     OPENAI_API_KEY=your_openai_api_key_here
     SUPABASE_URL=your_supabase_project_url
     SUPABASE_KEY=your_supabase_anon_key
     ```
   - Get OpenAI API key from: https://platform.openai.com/api-keys
   - Get Supabase credentials from: https://app.supabase.com/project/_/settings/api

6. **Set up Supabase database:**
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Copy and paste the contents of `supabase_schema.sql`
   - Click "Run" to execute the SQL and create the necessary tables

7. **Run the backend server:**
   ```bash
   uvicorn app:app --reload
   ```

   The backend will run on `http://localhost:8000`

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd interview-agent/frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:5173`

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the `backend` directory with the following:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key-here

# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-supabase-anon-key-here
```

### ChromaDB Setup

ChromaDB will automatically create a local database in `backend/chroma_db/` when first used. No additional setup required. The directory will be created automatically with write permissions.

### Supabase Database Schema

The database schema includes:
- **candidates table**: Stores candidate information, answers, and scores
- **Indexes**: Optimized queries on role and created_at
- **Row Level Security (RLS)**: Enabled for data protection
- **Automatic timestamps**: Created_at and updated_at are managed automatically

## 📖 Usage

1. **Start the backend server:**
   ```bash
   cd interview-agent/backend
   uvicorn app:app --reload
   ```

2. **Start the frontend server:**
   ```bash
   cd interview-agent/frontend
   npm run dev
   ```

3. **Open the application:**
   - Navigate to `http://localhost:5173` in your browser

4. **Conduct an interview:**
   - Select or enter a role (e.g., "Full Stack Developer", "Data Scientist")
   - Choose difficulty level (easy, medium, hard)
   - Click "Start / Next Question" to begin
   - Type your answer in the text area
   - Click "Submit Answer" to receive AI-powered feedback and scoring

## 📡 API Documentation

### Base URL
```
http://localhost:8000/api/interview
```

### Endpoints

#### 1. Get Interview Question
**POST** `/ask`

Generates a new interview question based on role and difficulty level.

**Request Body:**
```json
{
  "role": "Full Stack Developer",
  "difficulty": "medium",
  "history": ["question1", "question2"]
}
```

**Response:**
```json
{
  "question": "Explain the difference between REST and GraphQL APIs.",
  "role": "Full Stack Developer",
  "difficulty": "medium"
}
```

**Parameters:**
- `role` (string, required): The job role for the interview
- `difficulty` (string, optional): "easy", "medium", or "hard" (default: "easy")
- `history` (array, optional): List of previous questions to avoid repetition

#### 2. Evaluate Answer
**POST** `/evaluate`

Evaluates a candidate's answer and provides feedback and scoring.

**Request Body:**
```json
{
  "question": "Explain the difference between REST and GraphQL APIs.",
  "answer": "REST is a stateless architecture...",
  "role": "Full Stack Developer",
  "difficulty": "medium"
}
```

**Response:**
```json
{
  "score": 8.5,
  "feedback": "Excellent explanation of REST principles...",
  "strengths": ["Clear understanding", "Good examples"],
  "improvements": ["Could mention GraphQL advantages"]
}
```

**Parameters:**
- `question` (string, required): The interview question
- `answer` (string, required): The candidate's answer
- `role` (string, optional): The job role context
- `difficulty` (string, optional): The difficulty level

#### 3. Test Endpoint
**GET** `/test`

Health check endpoint to verify the API is running.

**Response:**
```json
{
  "ok": true,
  "message": "Interview routes working"
}
```

#### 4. Check API Key Status
**GET** `/check-api-key`

Checks if the OpenAI API key is configured correctly.

**Response:**
```json
{
  "api_key_set": true,
  "api_key_length": 51,
  "client_initialized": true,
  "env_file_exists": true,
  "env_file_path": "/path/to/backend/.env"
}
```

## 📁 Project Structure

```
interview-agent/
├── backend/
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── evaluation.py      # Answer evaluation agent
│   │   ├── memory.py          # Interview memory management
│   │   └── questioning.py     # Question generation agent
│   ├── database/
│   │   └── db.py              # Supabase database client
│   ├── models/
│   │   └── candidate.py       # Candidate data models
│   ├── routes/
│   │   ├── __init__.py
│   │   └── interview_routes.py # API route handlers
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── ai_client.py       # OpenAI/LangChain client
│   │   ├── helpers.py         # Utility functions
│   │   └── vector_store.py    # ChromaDB vector store
│   ├── app.py                 # FastAPI application
│   ├── requirements.txt       # Python dependencies
│   ├── supabase_schema.sql    # Database schema
│   └── SETUP_GUIDE.md         # Additional setup details
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── navbar.jsx     # Navigation component
│   │   ├── hooks/
│   │   │   └── useInterview.js # Interview state management
│   │   ├── pages/
│   │   │   └── home.jsx       # Main interview page
│   │   ├── App.jsx            # Root component
│   │   ├── App.css            # Application styles
│   │   ├── index.css          # Global styles
│   │   └── main.jsx           # Application entry point
│   ├── package.json           # Node.js dependencies
│   ├── vite.config.js         # Vite configuration
│   └── eslint.config.js       # ESLint configuration
└── README.md                  # This file
```

## 🏗️ Architecture

### LangChain Integration

The project uses LangChain for structured AI workflows:

- **Question Generation**: 
  - Uses `ChatPromptTemplate` for consistent prompting
  - Implements `ChatOpenAI` for structured LLM interactions
  - Chains prompts and LLMs for better control flow

- **Answer Evaluation**:
  - Uses `PydanticOutputParser` for structured JSON output parsing
  - Ensures consistent evaluation format with scoring and feedback
  - Validates outputs using Pydantic models

### ChromaDB Vector Store

- **Storage**: All question-answer pairs are stored as embeddings
- **Search**: Similar questions are found using vector similarity search
- **Location**: `backend/chroma_db/` (local persistent storage)
- **Embeddings**: Uses OpenAI embeddings (text-embedding-3-small)
- **Purpose**: Prevents duplicate questions and enables intelligent question selection

### Supabase Database

- **Storage**: PostgreSQL-based storage for candidate data
- **Schema**: Stores interview history, answers, and scores
- **Security**: Row Level Security (RLS) enabled
- **Features**: 
  - Automatic timestamp management (created_at, updated_at)
  - JSONB columns for flexible data storage
  - Indexed queries for performance

### System Flow

1. **Question Generation**:
   - User selects role and difficulty
   - System checks ChromaDB for similar questions
   - LangChain generates new question using OpenAI
   - Question is stored in ChromaDB as embedding

2. **Answer Evaluation**:
   - User submits answer
   - LangChain evaluates answer using structured output
   - Feedback and score are generated
   - Data is saved to Supabase database

3. **Memory Management**:
   - Interview history is tracked
   - Previous questions are used to avoid repetition
   - Vector search ensures question diversity

## 🔧 Troubleshooting

### Backend Issues

#### ChromaDB Issues
- **Problem**: ChromaDB fails to initialize
- **Solution**: 
  - Check that `chroma_db/` directory has write permissions
  - If ChromaDB fails, the system will continue without vector storage
  - Delete `chroma_db/` directory and restart to recreate

#### Supabase Issues
- **Problem**: Data not saving to database
- **Solution**:
  - Verify `.env` file has correct `SUPABASE_URL` and `SUPABASE_KEY`
  - Check Supabase dashboard for connection status
  - Ensure database schema is set up correctly (run `supabase_schema.sql`)
  - If Supabase credentials are missing, data won't be saved but the app will still work

#### LangChain Issues
- **Problem**: LangChain errors or fallback to direct API calls
- **Solution**:
  - Ensure `langchain` and `langchain-openai` are installed: `pip install langchain langchain-openai`
  - Check OpenAI API key is valid and has sufficient credits
  - Verify Python version is 3.11+

#### API Key Issues
- **Problem**: API key not working
- **Solution**:
  - Verify API key is set in `.env` file
  - Check API key format (should start with `sk-`)
  - Ensure API key has sufficient credits
  - Use `/api/interview/check-api-key` endpoint to verify configuration

### Frontend Issues

#### CORS Errors
- **Problem**: Frontend can't connect to backend
- **Solution**:
  - Verify backend is running on `http://localhost:8000`
  - Check CORS settings in `backend/app.py`
  - Ensure frontend is running on `http://localhost:5173`

#### Build Errors
- **Problem**: npm install or build fails
- **Solution**:
  - Delete `node_modules` and `package-lock.json`
  - Run `npm install` again
  - Check Node.js version (requires 18+)

### General Issues

#### Port Already in Use
- **Problem**: Port 8000 or 5173 already in use
- **Solution**:
  - Backend: Change port in uvicorn command: `uvicorn app:app --reload --port 8001`
  - Frontend: Update `vite.config.js` to use different port
  - Update API_BASE in frontend code if backend port changes

#### Environment Variables Not Loading
- **Problem**: `.env` file not being read
- **Solution**:
  - Ensure `.env` file is in `backend/` directory
  - Check file name is exactly `.env` (not `.env.txt`)
  - Restart the backend server after creating/modifying `.env`

## ✅ Project Requirements

This project satisfies the following requirements:

- ✅ **AI Models**: OpenAI GPT-4o-mini
- ✅ **Frameworks**: LangChain for structured AI workflows
- ✅ **Vector DBs**: ChromaDB for embeddings storage and similarity search
- ✅ **UI**: React (HTML/JS) with modern UI/UX
- ✅ **Databases**: Supabase (PostgreSQL) for persistent data storage

## 📝 Notes

- **With OpenAI API Key**: Unlimited AI-generated questions tailored to the role and difficulty
- **Without API Key**: Uses a fallback system with 10 questions per difficulty level per role type
- **Vector Search**: Automatically searches for similar questions to avoid repetition
- **Embeddings**: All Q&A pairs are stored as embeddings for future reference
- **Interview History**: The system automatically tracks question history to avoid repeats
- **Fallback System**: The application gracefully handles missing API keys or service failures

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available for use.

---

**Happy Interviewing! 🎯**
