import {getToken} from './loginModel.jsx';

// base url for all backend api calls
const API_BASE = 'http://localhost:3010/api/v0';

/**
 * list groups user is in (sidebar); empty array on error
 * @returns {Promise<Array>} list of groups
 */
export async function fetchGroups() {
  const token = getToken();
  const response = await fetch(`${API_BASE}/group`, {
    headers: {Authorization: `Bearer ${token}`},
  });
  if (response.ok) {
    return response.json();
  }
  return [];
}

