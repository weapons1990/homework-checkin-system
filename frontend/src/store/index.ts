import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authAPI } from '@/api'

export const useUserStore = defineStore('user', () => {
  // 从localStorage加载用户数据
  const loadUserFromStorage = () => {
    const userStr = localStorage.getItem('user')
    return userStr ? JSON.parse(userStr) : null
  }

  const user = ref<any>(loadUserFromStorage())
  const token = ref<string>(localStorage.getItem('token') || '')

  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUser = (userData: any) => {
    user.value = userData
    // 持久化用户数据到localStorage
    if (userData) {
      localStorage.setItem('user', JSON.stringify(userData))
    } else {
      localStorage.removeItem('user')
    }
  }

  const login = async (username: string, password: string) => {
    const res: any = await authAPI.login({ username, password })
    if (res.success) {
      setToken(res.data.token)
      setUser(res.data.user)
      return res.data.user
    }
    throw new Error(res.message)
  }

  const logout = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
  }

  const fetchUserInfo = async () => {
    const res: any = await authAPI.getCurrentUser()
    if (res.success) {
      setUser(res.data)
    }
  }

  return {
    user,
    token,
    setToken,
    setUser,
    login,
    logout,
    fetchUserInfo
  }
})
