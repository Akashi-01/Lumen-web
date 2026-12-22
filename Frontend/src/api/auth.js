// src/api/auth.js

const API_ORIGIN = import.meta.env.VITE_API_URL || "http://localhost:8080";
const BASE_URL = `${API_ORIGIN}/api/auth`; 

async function authRequest(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (status ${res.status})`);
  }
  return data;
}

export function registerUser({ name, email, password }) {
  return authRequest("/register", {
    method: "POST",
    body: { name, email, password },
  });
}

export function loginUser({ email, password }) {
  return authRequest("/login", {
    method: "POST",
    body: { email, password },
  });
}

export function getCurrentUser(token) {
  return authRequest("/me", { token });
}

export function logoutUser(token) {
  return authRequest("/logout", { method: "POST", token });
}
