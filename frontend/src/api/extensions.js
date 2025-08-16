import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/extensions';

export async function getExtensions(params = {}) {
  const res = await axios.get(BASE_URL, { params });
  return res.data;
}

export async function getExtensionById(id) {
  const res = await axios.get(`${BASE_URL}/${id}`);
  return res.data;
}

export async function addExtension(data) {
  const res = await axios.post(BASE_URL, data);
  return res.data;
}

export async function rescoreExtension(id) {
  const res = await axios.patch(`${BASE_URL}/${id}/score`);
  return res.data;
}


