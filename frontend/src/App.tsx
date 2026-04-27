import { useEffect, useState } from "react";
import { analyzeResume, getCandidates } from "./api/resumeApi";
import "./App.css";

type Analysis = {
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  recommendation: string;
  explanation: string;
  improvement_suggestions: string[];
};

type Candidate = {
  id: number;
  filename: string;
  score: number;
  recommendation: string;
  matched_skills: string;
  missing_skills: string;
  explanation: string;
  improvement_suggestions: string;
};

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState<string>("");
  const [result, setResult] = useState<Analysis | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const loadCandidates = async (): Promise<void> => {
    try {
      const data = await getCandidates();
      setCandidates(data);
    } catch (err: unknown) {
      console.error(err);
      setError("Unable to load candidates.");
    }
  };

  useEffect(() => {
    const fetchCandidates = async (): Promise<void> => {
      await loadCandidates();
    };

    fetchCandidates();
  }, []);

  const handleSubmit = async (): Promise<void> => {
    if (!file || !jobDescription.trim()) {
      setError("Please upload a resume and enter job description.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await analyzeResume(file, jobDescription);
      setResult(data.analysis);
      await loadCandidates();
    } catch (err: unknown) {
      console.error(err);
      setError("Unable to analyze resume. Please check backend server.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = (): void => {
    setFile(null);
    setJobDescription("");
    setResult(null);
    setError("");
  };

  return (
    <div className="app">
      <div className="navbar">
        <h2>SmartHire AI</h2>
      </div>

      <div className="hero">
        <p className="tag">AI Hiring Platform</p>
        <h1>AI Resume Screening System</h1>
        <p className="subtitle">
          Upload resumes, compare with job descriptions, rank candidates, and get improvement suggestions.
        </p>
      </div>

      <div className="dashboard">
        <div className="card input-card">
          <h2>Candidate Analysis</h2>

          <label htmlFor="resume">Upload Resume PDF</label>
          <input
            id="resume"
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />

          {file && <p className="file-name">Selected: {file.name}</p>}

          <label htmlFor="jobDescription">Job Description</label>
          <textarea
            id="jobDescription"
            placeholder="Paste job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={8}
          />

          <button type="button" onClick={handleSubmit} disabled={loading}>
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>

          {error && <p className="error">{error}</p>}
        </div>

        <div className="card result-card">
          {!result ? (
            <div className="empty-state">
              <h2>No Analysis Yet</h2>
              <p>Your resume match report will appear here after analysis.</p>
            </div>
          ) : (
            <>
              <div className="score-section">
                <div className="score-circle">
                  <span>{result.match_score}%</span>
                </div>

                <div>
                  <h2>{result.recommendation}</h2>
                  <p>{result.explanation}</p>
                </div>
              </div>

              <div className="skills-section">
                <div>
                  <h3>Matched Skills</h3>
                  <div className="skills-list">
                    {result.matched_skills.map((skill, index) => (
                      <span className="skill matched" key={`${skill}-${index}`}>
                        ✓ {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3>Missing Skills</h3>
                  <div className="skills-list">
                    {result.missing_skills.map((skill, index) => (
                      <span className="skill missing" key={`${skill}-${index}`}>
                        ✕ {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="suggestion-box">
                <h3>Improvement Suggestions</h3>
                <ul>
                  {result.improvement_suggestions.map((suggestion, index) => (
                    <li key={index}>{suggestion}</li>
                  ))}
                </ul>
              </div>

              <button type="button" className="secondary-btn" onClick={resetForm}>
                Analyze Another Resume
              </button>
            </>
          )}
        </div>
      </div>

      <div className="card table-card">
        <h2>Candidate Ranking Dashboard</h2>

        {candidates.length === 0 ? (
          <p>No candidates analyzed yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Resume</th>
                <th>Score</th>
                <th>Recommendation</th>
                <th>Matched Skills</th>
                <th>Missing Skills</th>
                <th>Suggestions</th>
              </tr>
            </thead>

            <tbody>
              {candidates.map((candidate, index) => (
                <tr
                  key={candidate.id}
                  className={index === 0 ? "top-candidate" : ""}
                >
                  <td>#{index + 1}</td>
                  <td>{candidate.filename}</td>
                  <td>
                    <span className="score-badge">{candidate.score}%</span>
                  </td>
                  <td>{candidate.recommendation}</td>
                  <td>{candidate.matched_skills || "None"}</td>
                  <td>{candidate.missing_skills || "None"}</td>
                  <td>{candidate.improvement_suggestions || "None"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default App;