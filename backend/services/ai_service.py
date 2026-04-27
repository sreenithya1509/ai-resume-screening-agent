import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI()

def analyze_resume(resume_text, job_description):
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "user",
                    "content": f"""
You are an AI hiring assistant.

Analyze this resume based on the job description.

Return:
- Match Score (0-100)
- Matched Skills
- Missing Skills
- Short Explanation

Resume:
{resume_text}

Job Description:
{job_description}
"""
                }
            ],
            temperature=0.3
        )

        return response.choices[0].message.content

    except Exception as e:
        return f"Error: {str(e)}"