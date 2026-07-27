from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime
import json

from ai_service import analyze_code
from database import get_db, engine
from models import Base, Analysis

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Code Reviewer API", version="1.0.0")

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://your-frontend-url.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class CodeRequest(BaseModel):
    code: str
    language: str = "python"

class CodeResponse(BaseModel):
    success: bool
    data: dict
    id: int

@app.post("/analyze", response_model=CodeResponse)
async def analyze(request: CodeRequest, db: Session = Depends(get_db)):
    """
    Analyze code and save to database.
    """
    try:
        # Call AI service
        result = analyze_code(request.code, request.language)
        
        # Save to database
        analysis = Analysis(
            code=request.code,
            language=request.language,
            summary=result.get("summary", ""),
            suggestions=json.dumps(result.get("suggestions", [])),
            bugs=json.dumps(result.get("bugs", [])),
            security_issues=json.dumps(result.get("security_issues", [])),
            improvements=json.dumps(result.get("improvements", []))
        )
        db.add(analysis)
        db.commit()
        db.refresh(analysis)
        
        return {
            "success": True,
            "data": result,
            "id": analysis.id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history")
async def get_history(limit: int = 10, db: Session = Depends(get_db)):
    """
    Get recent analysis history.
    """
    analyses = db.query(Analysis).order_by(Analysis.created_at.desc()).limit(limit).all()
    
    return {
        "analyses": [
            {
                "id": a.id,
                "language": a.language,
                "summary": a.summary,
                "created_at": a.created_at.isoformat(),
                "code_preview": a.code[:150] + "..." if len(a.code) > 150 else a.code
            }
            for a in analyses
        ]
    }

@app.get("/analysis/{analysis_id}")
async def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    """
    Get full analysis by ID.
    """
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    
    return analysis.to_dict()

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}