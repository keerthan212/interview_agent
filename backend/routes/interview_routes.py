from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List

from agents.questioning import questioning_agent
from agents.evaluation import evaluation_agent

router = APIRouter(tags=["Interview"])


class AskRequest(BaseModel):
    role: str
    difficulty: str = "easy"
    history: List[str] = []


class EvaluateRequest(BaseModel):
    question: str
    answer: str
    role: str = ""
    difficulty: str = ""


@router.post("/ask")
def ask_question(req: AskRequest):
    try:
        return questioning_agent(req.role, req.difficulty, req.history)
    except Exception as e:
        print(f"Error in ask_question: {e}")
        raise HTTPException(status_code=500, detail=f"Error generating question: {str(e)}")


@router.post("/evaluate")
def evaluate_answer(req: EvaluateRequest):
    try:
        return evaluation_agent(req.question, req.answer, role=req.role, difficulty=req.difficulty)
    except Exception as e:
        print(f"Error in evaluate_answer: {e}")
        raise HTTPException(status_code=500, detail=f"Error evaluating answer: {str(e)}")


@router.get("/test")
def test():
    return {"ok": True, "message": "Interview routes working"}


@router.get("/check-api-key")
def check_api_key():
    from utils.ai_client import _get_langchain_llm
    import os
    from dotenv import load_dotenv
    from pathlib import Path
    
    BACKEND_DIR = Path(__file__).parent.parent
    ENV_FILE = BACKEND_DIR / ".env"
    load_dotenv(dotenv_path=ENV_FILE, override=True)
    
    api_key = os.getenv("OPENAI_API_KEY")
    client = _get_langchain_llm()
    
    return {
        "api_key_set": bool(api_key),
        "api_key_length": len(api_key) if api_key else 0,
        "client_initialized": client is not None,
        "env_file_exists": ENV_FILE.exists(),
        "env_file_path": str(ENV_FILE)
    }
