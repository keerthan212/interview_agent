import os
from dotenv import load_dotenv
from pathlib import Path
from supabase import create_client, Client
from typing import Optional

# Get the backend directory
BACKEND_DIR = Path(__file__).parent.parent
ENV_FILE = BACKEND_DIR / ".env"
load_dotenv(dotenv_path=ENV_FILE)

# Supabase client
_supabase_client: Optional[Client] = None


def get_supabase_client() -> Optional[Client]:
    """Initialize and return Supabase client."""
    global _supabase_client
    
    if _supabase_client is not None:
        return _supabase_client
    
    # Reload .env to ensure we have the latest values
    load_dotenv(dotenv_path=ENV_FILE, override=True)
    
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY")
    
    if SUPABASE_URL and SUPABASE_KEY:
        try:
            _supabase_client = create_client(SUPABASE_URL, SUPABASE_KEY)
            print("✅ Supabase client initialized successfully")
        except Exception as e:
            print(f"Error initializing Supabase client: {e}")
            _supabase_client = None
    else:
        print("⚠️ SUPABASE_URL or SUPABASE_KEY missing. Using fallback storage.")
        _supabase_client = None
    
    return _supabase_client


def save_candidate_data(name: str, role: str, answers: list, scores: list):
    """Save candidate interview data to Supabase."""
    client = get_supabase_client()
    
    if not client:
        print("⚠️ Supabase not available. Data not saved.")
        return None
    
    try:
        data = {
            "name": name,
            "role": role,
            "answers": answers,
            "scores": scores
        }
        
        result = client.table("candidates").insert(data).execute()
        print("✅ Candidate data saved to Supabase")
        return result.data
    except Exception as e:
        print(f"Error saving candidate data to Supabase: {e}")
        return None


def get_candidate_data(candidate_id: Optional[int] = None):
    """Retrieve candidate data from Supabase."""
    client = get_supabase_client()
    
    if not client:
        return None
    
    try:
        if candidate_id:
            result = client.table("candidates").select("*").eq("id", candidate_id).execute()
        else:
            result = client.table("candidates").select("*").execute()
        
        return result.data
    except Exception as e:
        print(f"Error retrieving candidate data from Supabase: {e}")
        return None
