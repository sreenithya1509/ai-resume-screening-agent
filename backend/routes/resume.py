from fastapi import APIRouter, UploadFile, File, Form
from services.pdf_parser import extract_text_from_pdf
from services.scoring import analyze_resume_rule_based
from models import SessionLocal, Candidate

router = APIRouter()


@router.post("/analyze")
async def analyze(file: UploadFile = File(...), job_description: str = Form(...)):
    resume_text = extract_text_from_pdf(file)

    result = analyze_resume_rule_based(resume_text, job_description)

    db = SessionLocal()

    candidate = Candidate(
        filename=file.filename,
        score=result["match_score"],
        recommendation=result["recommendation"],
        matched_skills=", ".join(result["matched_skills"]),
        missing_skills=", ".join(result["missing_skills"]),
        explanation=result["explanation"],
        improvement_suggestions=" | ".join(result["improvement_suggestions"]),
    )

    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    db.close()

    return {
        "filename": file.filename,
        "analysis": result,
    }


@router.get("/candidates")
def get_candidates():
    db = SessionLocal()

    candidates = db.query(Candidate).order_by(Candidate.score.desc()).all()

    result = []

    for candidate in candidates:
        result.append(
            {
                "id": candidate.id,
                "filename": candidate.filename,
                "score": candidate.score,
                "recommendation": candidate.recommendation,
                "matched_skills": candidate.matched_skills,
                "missing_skills": candidate.missing_skills,
                "explanation": candidate.explanation,
                "improvement_suggestions": candidate.improvement_suggestions,
            }
        )

    db.close()

    return result