from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.interview_routes import router as interview_router

app = FastAPI(title="AI Interview Agent", version="1.0.0")

# CORS so React (port 5173) can call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "AI Interview Agent Backend Running!"}

# All interview endpoints under /api/interview/...
app.include_router(interview_router, prefix="/api/interview")
