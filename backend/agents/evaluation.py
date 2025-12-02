from typing import Dict
from utils.ai_client import ai_chat
from utils.vector_store import store_qa_embedding
try:
    from langchain_core.prompts import ChatPromptTemplate
except ImportError:
    from langchain.prompts import ChatPromptTemplate
try:
    from langchain_core.output_parsers import PydanticOutputParser
except ImportError:
    from langchain.output_parsers import PydanticOutputParser
from pydantic import BaseModel, Field
import json


class EvaluationScores(BaseModel):
    """Structured output model for evaluation scores."""
    depth: int = Field(description="Score from 0 to 10 for answer depth")
    accuracy: int = Field(description="Score from 0 to 10 for answer accuracy")
    communication: int = Field(description="Score from 0 to 10 for communication clarity")
    overall: int = Field(description="Overall score from 0 to 10")


class EvaluationResult(BaseModel):
    """Complete evaluation result."""
    scores: EvaluationScores
    feedback: str = Field(description="Short feedback in 2-3 sentences")


def _fallback_evaluation(question: str, answer: str) -> Dict:
    """
    Simple heuristic scoring if AI is unavailable.
    """
    word_count = len(answer.split())

    if word_count < 5:
        depth = 2
        accuracy = 3
        communication = 3
        fb = "Your answer is too short. Try to explain with more detail."
    elif word_count < 20:
        depth = 6
        accuracy = 6
        communication = 7
        fb = "Decent answer. You can improve by adding structure and examples."
    else:
        depth = 8
        accuracy = 8
        communication = 8
        fb = "Good, detailed answer with clear explanation."

    overall = round((depth + accuracy + communication) / 3, 1)

    return {
        "question": question,
        "answer": answer,
        "scores": {
            "depth": depth,
            "accuracy": accuracy,
            "communication": communication,
            "overall": overall
        },
        "feedback": fb
    }


def evaluation_agent(question: str, answer: str, role: str = "", difficulty: str = "") -> Dict:
    """
    AI-powered evaluation using LangChain with structured output parsing.
    Stores Q&A embeddings in ChromaDB for future reference.
    """
    from utils.ai_client import _get_langchain_llm
    
    llm = _get_langchain_llm()
    
    if llm:
        try:
            # Create output parser
            parser = PydanticOutputParser(pydantic_object=EvaluationResult)
            
            # Create LangChain prompt template with structured output
            prompt_template = ChatPromptTemplate.from_messages([
                ("system", """You are an expert technical interviewer. 
Evaluate candidate answers with precision and provide constructive feedback.
{format_instructions}"""),
                ("user", """Evaluate the candidate's answer.

Question: {question}
Answer: {answer}

Provide scores (0-10) for:
- Depth: How well the answer addresses the question's complexity
- Accuracy: How correct and factual the answer is
- Communication: How clear and well-structured the answer is
- Overall: Overall assessment

Provide feedback in 2-3 sentences.""")
            ])
            
            # Format the prompt with parser instructions
            prompt = prompt_template.partial(format_instructions=parser.get_format_instructions())
            
            # Create chain
            chain = prompt | llm | parser
            
            # Invoke chain
            result = chain.invoke({
                "question": question,
                "answer": answer
            })
            
            # Convert to dict format
            evaluation_data = {
                "question": question,
                "answer": answer,
                "scores": {
                    "depth": result.scores.depth,
                    "accuracy": result.scores.accuracy,
                    "communication": result.scores.communication,
                    "overall": result.scores.overall
                },
                "feedback": result.feedback
            }
            
            # Store Q&A embedding in ChromaDB
            store_qa_embedding(
                question=question,
                answer=answer,
                role=role or "General",
                difficulty=difficulty or "medium",
                scores=evaluation_data["scores"]
            )
            
            return evaluation_data
            
        except Exception as e:
            print(f"⚠️ Error in LangChain evaluation agent: {e}")
            print(f"Error details: {str(e)}")
            # Fall back to JSON parsing if structured output fails
            try:
                raw = ai_chat(f"""You are an expert technical interviewer.

Evaluate the candidate's answer.

Question: {question}
Answer: {answer}

Return a STRICT JSON object with this exact structure:

{{
  "scores": {{
    "depth": number from 0 to 10,
    "accuracy": number from 0 to 10,
    "communication": number from 0 to 10,
    "overall": number from 0 to 10
  }},
  "feedback": "short feedback in 2-3 sentences"
}}
No markdown, no explanation, JSON only.""")
                
                if raw:
                    raw = raw.strip()
                    # Try to extract JSON from markdown code blocks if present
                    if "```json" in raw:
                        raw = raw.split("```json")[1].split("```")[0].strip()
                    elif "```" in raw:
                        raw = raw.split("```")[1].split("```")[0].strip()
                    
                    data = json.loads(raw)
                    evaluation_data = {
                        "question": question,
                        "answer": answer,
                        "scores": data.get("scores", {}),
                        "feedback": data.get("feedback", "")
                    }
                    
                    # Store Q&A embedding
                    store_qa_embedding(
                        question=question,
                        answer=answer,
                        role=role or "General",
                        difficulty=difficulty or "medium",
                        scores=evaluation_data["scores"]
                    )
                    
                    return evaluation_data
            except Exception as json_error:
                print(f"⚠️ JSON parsing also failed: {json_error}")
    
    # If all AI methods fail, use fallback
    return _fallback_evaluation(question, answer)
