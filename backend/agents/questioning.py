from typing import List, Dict
from utils.ai_client import ai_chat
from utils.vector_store import search_similar_qa, store_qa_embedding
try:
    from langchain_core.prompts import ChatPromptTemplate
except ImportError:
    from langchain.prompts import ChatPromptTemplate


def _fallback_question(role: str, difficulty: str, history: List[str]) -> Dict:
    """
    Your original rule-based question logic, used as fallback.
    """
    base_questions = {
        "general": {
            "easy": [
                "Tell me about yourself.",
                "Why are you interested in this role?",
                "What are your greatest strengths?",
                "What are your weaknesses and how do you work on them?",
                "Where do you see yourself in 5 years?",
                "Why should we hire you?",
                "What motivates you in your work?",
                "How do you handle stress and pressure?",
                "What is your ideal work environment?",
                "How do you stay updated with industry trends?",
            ],
            "medium": [
                "Describe a challenging project you worked on and how you handled it.",
                "How do you handle tight deadlines and pressure?",
                "Tell me about a time you had to work with a difficult team member.",
                "Describe a situation where you had to learn something new quickly.",
                "How do you prioritize tasks when you have multiple deadlines?",
                "Tell me about a time you made a mistake and how you handled it.",
                "Describe a situation where you had to explain a complex topic to someone.",
                "How do you handle feedback and criticism?",
                "Tell me about a time you had to adapt to a significant change.",
                "Describe a situation where you had to make a difficult decision.",
            ],
            "hard": [
                "What is your long-term vision for your career and how does this role fit in?",
                "Tell me about a time you failed. What did you learn?",
                "How do you handle situations where you disagree with your manager?",
                "Describe a time when you had to lead a project or team.",
                "What is the most difficult challenge you've faced in your career?",
                "How do you balance work and personal life?",
                "Tell me about a time you had to convince others of your idea.",
                "What would you do if you noticed unethical behavior in the workplace?",
                "How do you handle situations where you don't have all the information you need?",
                "Describe a time when you had to work on something outside your comfort zone.",
            ],
        },
        "developer": {
            "easy": [
                "What programming languages are you most comfortable with?",
                "What is the difference between a list and a dictionary in Python?",
                "Can you explain what version control is and why it's important?",
                "What is the difference between GET and POST requests?",
                "How do you debug code when something isn't working?",
                "What is an API and how have you used one?",
                "Explain the difference between frontend and backend development.",
                "What is a database and why do we need it?",
                "How do you handle errors in your code?",
                "What is the difference between a function and a method?",
            ],
            "medium": [
                "Explain the difference between synchronous and asynchronous programming.",
                "What is REST API and how have you used it?",
                "How would you handle a situation where your application is running slowly?",
                "Explain the concept of object-oriented programming.",
                "What is the difference between SQL and NoSQL databases?",
                "How do you ensure your code is secure?",
                "Explain the concept of caching and when you would use it.",
                "What is the difference between authentication and authorization?",
                "How would you test your code to ensure it works correctly?",
                "Explain what happens when a user visits a website.",
            ],
            "hard": [
                "How would you design a scalable microservices-based system?",
                "Explain how you would optimize a slow database-heavy application.",
                "How would you implement a distributed caching system?",
                "Explain the CAP theorem and its implications for distributed systems.",
                "How would you design a system to handle millions of concurrent users?",
                "What strategies would you use to ensure data consistency in a distributed system?",
                "How would you implement real-time features like live chat or notifications?",
                "Explain how you would handle database migrations in a production system.",
                "How would you design an API that needs to support multiple client types?",
                "What is your approach to handling technical debt in a codebase?",
            ],
        },
    }

    if "developer" in role.lower():
        questions = base_questions["developer"]
    else:
        questions = base_questions["general"]

    diff = difficulty.lower()
    if diff not in questions:
        diff = "easy"

    for q in questions[diff]:
        if q not in history:
            return {
                "question": q,
                "difficulty": diff,
                "finished": False
            }

    return {
        "question": "No more questions available for this round.",
        "difficulty": diff,
        "finished": True
    }


def questioning_agent(role: str, difficulty: str, history: List[str]) -> Dict:
    """
    AI-based questioning engine using LangChain with OpenAI GPT.
    Uses vector search to find similar questions and avoid repetition.
    """
    from utils.ai_client import _get_langchain_llm
    
    llm = _get_langchain_llm()
    
    if llm:
        try:
            # Search for similar questions in vector store
            similar_questions = []
            if history:
                # Use the last question to find similar ones
                similar_results = search_similar_qa(history[-1] if history else "", role=role, n_results=3)
                similar_questions = [r["metadata"].get("question", "") for r in similar_results if r.get("metadata")]
            
            # Create LangChain prompt template
            prompt_template = ChatPromptTemplate.from_messages([
                ("system", "You are an expert interview agent. Generate interview questions that are clear, specific, and appropriate for the given role and difficulty level."),
                ("user", """Job role: {role}
Difficulty level: {difficulty}

Questions already asked in this interview:
{history}

Similar questions found in database:
{similar_questions}

Your task:
- Ask exactly ONE new interview question.
- Do NOT repeat any of the previous questions.
- Do NOT repeat similar questions from the database.
- Make the question clear, concise, and specific to the role.
- Match the difficulty level appropriately.
- Return ONLY the question text, no extra formatting, no numbering, no quotes.""")
            ])
            
            # Create LangChain chain
            chain = prompt_template | llm
            
            # Format inputs
            history_text = "\n".join([f"- {q}" for q in history]) if history else "None"
            similar_text = "\n".join([f"- {q}" for q in similar_questions]) if similar_questions else "None"
            
            # Invoke chain
            result = chain.invoke({
                "role": role,
                "difficulty": difficulty,
                "history": history_text,
                "similar_questions": similar_text
            })
            
            ai_question = result.content if hasattr(result, 'content') else str(result)
            ai_question = ai_question.strip()
            
            # Clean up the question (remove quotes, numbering, etc.)
            ai_question = ai_question.strip('"\'')
            if ai_question.startswith(('1.', '2.', '3.', '-', '*')):
                ai_question = ai_question.split('.', 1)[-1].strip()
            
            if ai_question:
                return {
                    "question": ai_question,
                    "difficulty": difficulty,
                    "finished": False
                }
        except Exception as e:
            print(f"⚠️ Error in LangChain questioning agent: {e}")
    
    # If LangChain fails, use fallback
    return _fallback_question(role, difficulty, history)
