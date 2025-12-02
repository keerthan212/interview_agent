import os
from dotenv import load_dotenv
from pathlib import Path
from typing import List, Dict, Optional
import chromadb
from chromadb.config import Settings

# Get the backend directory
BACKEND_DIR = Path(__file__).parent.parent
ENV_FILE = BACKEND_DIR / ".env"
load_dotenv(dotenv_path=ENV_FILE)

# Initialize ChromaDB client
_chroma_client = None
_chroma_collection = None
_embeddings_model = None


def _get_chroma_client():
    """Initialize ChromaDB client."""
    global _chroma_client, _chroma_collection
    
    if _chroma_client is None:
        try:
            # Create persistent client
            chroma_path = BACKEND_DIR / "chroma_db"
            chroma_path.mkdir(exist_ok=True)
            
            _chroma_client = chromadb.PersistentClient(
                path=str(chroma_path),
                settings=Settings(anonymized_telemetry=False)
            )
            
            # Get or create collection
            _chroma_collection = _chroma_client.get_or_create_collection(
                name="interview_qa",
                metadata={"description": "Interview questions and answers embeddings"}
            )
            
            print("✅ ChromaDB initialized successfully")
        except Exception as e:
            print(f"Error initializing ChromaDB: {e}")
            _chroma_client = None
            _chroma_collection = None
    
    return _chroma_client, _chroma_collection


def _get_embeddings_model():
    """Initialize OpenAI embeddings model via LangChain."""
    global _embeddings_model
    
    if _embeddings_model is None:
        try:
            from langchain_openai import OpenAIEmbeddings
            
            OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
            if OPENAI_API_KEY:
                _embeddings_model = OpenAIEmbeddings(
                    model="text-embedding-3-small",
                    openai_api_key=OPENAI_API_KEY
                )
                print("✅ OpenAI Embeddings model initialized")
            else:
                print("⚠️ OPENAI_API_KEY missing. Embeddings will not work.")
        except Exception as e:
            print(f"Error initializing embeddings model: {e}")
            _embeddings_model = None
    
    return _embeddings_model


def store_qa_embedding(question: str, answer: str, role: str, difficulty: str, scores: Optional[Dict] = None):
    """Store question-answer pair with embeddings in ChromaDB."""
    client, collection = _get_chroma_client()
    embeddings_model = _get_embeddings_model()
    
    if not client or not collection or not embeddings_model:
        print("⚠️ ChromaDB or embeddings not available. Skipping vector storage.")
        return None
    
    try:
        # Create combined text for embedding
        combined_text = f"Question: {question}\nAnswer: {answer}\nRole: {role}\nDifficulty: {difficulty}"
        
        # Generate embedding
        embedding = embeddings_model.embed_query(combined_text)
        
        # Create unique ID
        import uuid
        qa_id = str(uuid.uuid4())
        
        # Store in ChromaDB
        collection.add(
            ids=[qa_id],
            embeddings=[embedding],
            documents=[combined_text],
            metadatas=[{
                "question": question,
                "answer": answer,
                "role": role,
                "difficulty": difficulty,
                "scores": str(scores) if scores else ""
            }]
        )
        
        print(f"✅ Stored QA embedding in ChromaDB: {qa_id}")
        return qa_id
    except Exception as e:
        print(f"Error storing QA embedding: {e}")
        return None


def search_similar_qa(query: str, role: Optional[str] = None, n_results: int = 5) -> List[Dict]:
    """Search for similar questions/answers using vector similarity."""
    client, collection = _get_chroma_client()
    embeddings_model = _get_embeddings_model()
    
    if not client or not collection or not embeddings_model:
        return []
    
    try:
        # Generate query embedding
        query_embedding = embeddings_model.embed_query(query)
        
        # Build where clause for filtering
        where_clause = {}
        if role:
            where_clause["role"] = role
        
        # Search in ChromaDB
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results,
            where=where_clause if where_clause else None
        )
        
        # Format results
        formatted_results = []
        if results['ids'] and len(results['ids'][0]) > 0:
            for i in range(len(results['ids'][0])):
                formatted_results.append({
                    "id": results['ids'][0][i],
                    "document": results['documents'][0][i],
                    "metadata": results['metadatas'][0][i],
                    "distance": results['distances'][0][i] if 'distances' in results else None
                })
        
        return formatted_results
    except Exception as e:
        print(f"Error searching similar QA: {e}")
        return []

