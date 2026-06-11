export interface User {
  id: string
  email: string
  full_name: string
  profile_complete: boolean
  created_at: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface ParsedResume {
  skills: string[]
  experience: Array<{ title: string; company: string; duration: string; description: string }>
  education: Array<{ degree: string; institution: string; year: string }>
  job_titles: string[]
  years_of_experience: number | null
  location_preference: string | null
  summary: string | null
}

export interface Resume {
  id: string
  user_id: string
  raw_text: string
  parsed_data: ParsedResume
  uploaded_at: string
  filename: string
}

export interface Job {
  id: string
  external_id: string
  title: string
  company: string
  location: string
  salary_min: number | null
  salary_max: number | null
  job_type: string | null
  experience_level: string | null
  description: string
  required_skills: string[]
  apply_url: string
  posted_at: string | null
  source: string
  fetched_at: string
}

export interface MatchResult {
  job: Job
  match_score: number
  matching_skills: string[]
  missing_skills: string[]
  reasoning: string
}

export interface Application {
  id: string
  user_id: string
  job_id: string
  status: 'applied' | 'saved' | 'matched'
  match_score: number | null
  reasoning: string | null
  applied_at: string
}
