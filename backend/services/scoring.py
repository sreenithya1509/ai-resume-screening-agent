import re

SKILLS = [
    "python",
    "javascript",
    "typescript",
    "react",
    "fastapi",
    "tailwind",
    "redux",
    "zustand",
    "pydantic",
    "sqlalchemy",
    "tortoise orm",
    "openai",
    "anthropic",
    "hugging face",
    "prompt engineering",
    "docker",
    "aws",
    "gcp",
    "sql",
    "mongodb",
    "node.js",
    "express.js",
]

WEIGHTS = {
    "python": 3,
    "fastapi": 3,
    "react": 3,
    "typescript": 2,
    "tailwind": 2,
    "docker": 2,
    "aws": 2,
    "gcp": 2,
    "openai": 2,
    "prompt engineering": 2,
    "sql": 1,
    "mongodb": 1,
}


def clean_text(text: str) -> str:
    return re.sub(r"[^a-zA-Z0-9.+# ]", " ", text.lower())


def calculate_weighted_score(required_skills, matched_skills):
    total_weight = sum(WEIGHTS.get(skill, 1) for skill in required_skills)
    matched_weight = sum(WEIGHTS.get(skill, 1) for skill in matched_skills)

    if total_weight == 0:
        return 0

    return round((matched_weight / total_weight) * 100)


def generate_improvement_suggestions(missing_skills):
    suggestions = []

    if "python" in missing_skills:
        suggestions.append("Add Python projects or backend scripting experience.")
    if "fastapi" in missing_skills:
        suggestions.append("Build one FastAPI project with REST APIs.")
    if "typescript" in missing_skills:
        suggestions.append("Convert React projects from JavaScript to TypeScript.")
    if "tailwind" in missing_skills:
        suggestions.append("Use Tailwind CSS to build a modern responsive UI.")
    if "docker" in missing_skills:
        suggestions.append("Dockerize the frontend and backend services.")
    if "aws" in missing_skills or "gcp" in missing_skills:
        suggestions.append("Deploy one project on AWS, GCP, Render, or Vercel.")
    if "openai" in missing_skills or "anthropic" in missing_skills:
        suggestions.append("Integrate an LLM API for resume analysis or interview generation.")
    if "hugging face" in missing_skills:
        suggestions.append("Try a Hugging Face model for text classification or embeddings.")
    if "sqlalchemy" in missing_skills:
        suggestions.append("Use SQLAlchemy ORM to store candidates and analysis results.")
    if "pydantic" in missing_skills:
        suggestions.append("Use Pydantic schemas for request and response validation.")
    if "redux" in missing_skills or "zustand" in missing_skills:
        suggestions.append("Add Zustand or Redux for frontend state management.")

    if not suggestions:
        suggestions.append("Resume is well aligned with the job description.")

    return suggestions


def analyze_resume_rule_based(resume_text: str, job_description: str):
    resume = clean_text(resume_text)
    jd = clean_text(job_description)

    required_skills = [skill for skill in SKILLS if skill in jd]
    matched_skills = [skill for skill in required_skills if skill in resume]
    missing_skills = [skill for skill in required_skills if skill not in resume]

    score = calculate_weighted_score(required_skills, matched_skills)

    if score >= 75:
        recommendation = "Strong Match"
    elif score >= 50:
        recommendation = "Moderate Match"
    else:
        recommendation = "Needs Improvement"

    explanation = (
        f"The candidate matched {len(matched_skills)} out of "
        f"{len(required_skills)} required skills."
    )

    improvement_suggestions = generate_improvement_suggestions(missing_skills)

    return {
        "match_score": score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "recommendation": recommendation,
        "explanation": explanation,
        "improvement_suggestions": improvement_suggestions,
    }