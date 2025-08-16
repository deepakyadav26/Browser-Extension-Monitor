import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/keywords';

export async function getKeywords() {
  const res = await axios.get(BASE_URL);
  return res.data;
}

export async function addKeyword(data) {
  const res = await axios.post(BASE_URL, data);
  return res.data;
}


