import axios from 'axios'
import type { AuthResponse, Resume, MatchResult, Application } from './types'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/auth'
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  signup: (email: string, password: string, full_name: string) =>
    api.post<AuthResponse>('/auth/signup', { email, password, full_name }),
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
}

export const resumeApi = {
  upload: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post<Resume>('/resume/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  getMe: () => api.get<Resume>('/resume/me'),
}

export const jobsApi = {
  search: (params: {
    keywords?: string
    country?: string
    city?: string
    job_type?: string
    min_score?: number
    limit?: number
  }) => api.get<MatchResult[]>('/jobs/search', { params }),
}

export const applicationsApi = {
  list: () => api.get<Application[]>('/applications/'),
  save: (job_id: string, status: 'applied' | 'saved') =>
    api.post<Application>('/applications/', { job_id, status }),
  delete: (id: string) => api.delete(`/applications/${id}`),
}

export default api
