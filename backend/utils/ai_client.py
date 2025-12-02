import os
from dotenv import load_dotenv
from pathlib import Path

# Get the backend directory (where this file is located)
BACKEND_DIR = Path(__file__).parent.parent
ENV_FILE = BACKEND_DIR / ".env"

# Load .env file from backend directory
load_dotenv(dotenv_path=ENV_FILE)

# Lazy initialization - will be set when first needed
langchain_llm = None
_openai_client_initialized = False


def _get_langchain_llm():
    """Lazy initialization of LangChain OpenAI LLM."""
    global langchain_llm, _openai_client_initialized
    
    if _openai_client_initialized:
        return langchain_llm
    
    # Reload .env to ensure we have the latest values
    load_dotenv(dotenv_path=ENV_FILE, override=True)
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    
    if OPENAI_API_KEY:
        try:
            from langchain_openai import ChatOpenAI
            langchain_llm = ChatOpenAI(
                model="gpt-4o-mini",
                temperature=0.7,
                api_key=OPENAI_API_KEY
            )
            print("✅ LangChain OpenAI LLM initialized successfully")
        except Exception as e:
            print(f"Error initializing LangChain LLM: {e}")
            langchain_llm = None
    else:
        langchain_llm = None
    
    _openai_client_initialized = True
    return langchain_llm


def ai_chat(prompt: str) -> str:
    """
    Use LangChain with OpenAI GPT for structured AI workflows.
    Falls back to None if API key is missing.
    """
    llm = _get_langchain_llm()
    if llm:
        try:
            result = llm.invoke(prompt)
            response_text = result.content if hasattr(result, 'content') else str(result)
            print("✅ Using LangChain OpenAI for question generation")
            return response_text
        except Exception as e:
            print(f"⚠️ Error calling LangChain OpenAI: {e}")
            return None

    # Fallback: no key or client error
    print("⚠️ OPENAI_API_KEY missing. Using fallback questions (limited pool).")
    print("💡 Tip: Set OPENAI_API_KEY in .env file for unlimited AI-generated questions.")
    return None
