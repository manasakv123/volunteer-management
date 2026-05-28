import api from './api'

export const authService = {
  async register(data) {
    const res = await api.post('/api/auth/register', data)
    return res.data
  },

  async login(username, password) {
    const res = await api.post('/api/auth/login', { username, password })
    const { token, id, username: uname, email, role, fullName } = res.data
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify({ id, username: uname, email, role, fullName }))
    return res.data
  },

  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getUser() {
    const u = localStorage.getItem('user')
    return u ? JSON.parse(u) : null
  },

  isAuthenticated() {
    return !!localStorage.getItem('token')
  }
}
