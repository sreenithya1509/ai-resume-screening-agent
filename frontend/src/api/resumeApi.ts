import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

export const analyzeResume = async (file: File, jobDescription: string) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("job_description", jobDescription);

  const response = await axios.post(`${API_URL}/resume/analyze`, formData);
  return response.data;
};

export const getCandidates = async () => {
  const response = await axios.get(`${API_URL}/resume/candidates`);
  return response.data;
};