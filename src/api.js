const BASE_URL = '/api'

export async function loginUser(email, password) {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Login failed')
  }

  return data.user
}

export async function fetchUsers() {
  const response = await fetch(`${BASE_URL}/users`)
  return response.json()
}

export async function fetchWorkers() {
  const response = await fetch(`${BASE_URL}/workers`)
  return response.json()
}

export async function fetchJobs() {
  const response = await fetch(`${BASE_URL}/jobs`)
  return response.json()
}

export async function fetchChats() {
  const response = await fetch(`${BASE_URL}/chats`)
  return response.json()
}

export async function fetchComplaints() {
  const response = await fetch(`${BASE_URL}/complaints`)
  return response.json()
}

export async function fetchCategories() {
  const response = await fetch(`${BASE_URL}/categories`)
  return response.json()
}

export async function fetchSettings() {
  const response = await fetch(`${BASE_URL}/settings`)
  return response.json()
}
