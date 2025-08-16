const axios = require('axios');

const BASE_URL = 'https://addons.mozilla.org/api/v5/addons/addon/';
const SEARCH_URL = 'https://addons.mozilla.org/api/v5/addons/search/';

async function fetchExtensions({ page = 1, page_size = 25, query = '' } = {}) {
  const url = `${SEARCH_URL}?page=${page}&page_size=${page_size}&q=${encodeURIComponent(query)}`;
  const response = await axios.get(url);
  return response.data;
}

async function fetchExtensionDetails(slugOrId) {
  const url = `${BASE_URL}${slugOrId}/`;
  const response = await axios.get(url);
  return response.data;
}

module.exports = {
  fetchExtensions,
  fetchExtensionDetails
};


