import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from groq import Groq
import json
from datetime import datetime

load_dotenv()

# Fix: look for GROQ_API_KEY first, fallback to OPENAI_API_KEY if needed
api_key = os.getenv("GROQ_API_KEY") or os.getenv("OPENAI_API_KEY")

print(f"DEBUG: Groq API Key status -> {'Loaded successfully 🎉' if api_key else 'MISSING ❌'}")

client = Groq(api_key=api_key)

app = FastAPI(title="IT Support Copilot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows requests from your local frontend and anywhere else
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for ticket audit history
ticket_history = []

class DiagnosisRequest(BaseModel):
    problem: str

class DiagnosisResponse(BaseModel):
    severity: str
    category: str
    probable_cause: str
    steps: list[str]
    ticket_summary: str
    timestamp: str

@app.get("/tickets")
def get_tickets():
    """Returns the history of generated triage tickets for the frontend audit log."""
    return ticket_history

@app.post("/diagnose", response_model=DiagnosisResponse)
async def diagnose_problem(request: DiagnosisRequest):
    if not request.problem.strip():
        raise HTTPException(status_code=400, detail="Problem description cannot be empty.")
    
    if not api_key:
        raise HTTPException(status_code=500, detail="API key is missing from backend environment.")

    prompt = f"""
    You are an expert IT Support AI Copilot. Analyze the following user problem:
    "{request.problem}"

    You must respond with ONLY a valid JSON object. Do not include any explanations, markdown formatting, or text outside the JSON. Use this exact structure:
    {{
      "severity": "Low",
      "category": "Software & Apps",
      "probable_cause": "A precise explanation of the root cause specific to this issue",
      "steps": ["Step 1 specific to this issue", "Step 2", "Step 3", "Step 4"],
      "ticket_summary": "A professional IT support ticket summary describing the incident and initial triage."
    }}
    """

    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3
        )
        content = response.choices[0].message.content.strip()
        print(f"DEBUG AI Response: {content}")
        
        # Clean up any markdown code blocks if present
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0]
        elif "```" in content:
            content = content.split("```")[1].split("```")[0]
            
        data = json.loads(content.strip())
        data["timestamp"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # Append the new ticket to our in-memory history list
        ticket_history.append(data)
        
        return data

    except Exception as e:
        print(f"ERROR in /diagnose: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")

@app.get("/")
def health_check():
    return {"status": "Enterprise AI IT Copilot Backend (Groq Powered) is active 🚀"}