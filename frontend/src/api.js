import axios from 'axios'

export const api = axios.create()

export function errorMessage(error, fallback) {
  const data = error.response?.data
  if (typeof data === 'string' && data !== '') {
    return data
  }
  if (data && typeof data.message === 'string') {
    return data.message
  }
  return fallback
}
