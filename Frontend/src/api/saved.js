// src/api/saved.js

const BASE_URL = "http://localhost:8080/api/saved";

async function savedRequest(path, { method = "GET", token } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (status ${res.status})`);
  }
  return data;
}

export function getSavedTalks(token) {
  return savedRequest("/", { token });
}

export function saveTalk(videoId, token) {
  return savedRequest(`/${videoId}`, { method: "POST", token });
}

export function unsaveTalk(videoId, token) {
  return savedRequest(`/${videoId}`, { method: "DELETE", token });
}
