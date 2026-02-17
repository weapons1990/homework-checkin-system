import axios from 'axios'
import { ElMessage } from 'element-plus'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    if (error.response) {
      const message = error.response.data?.message || '请求失败'
      ElMessage.error(message)

      if (error.response.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    } else {
      ElMessage.error('网络错误')
    }
    return Promise.reject(error)
  }
)

// 认证相关API
export const authAPI = {
  login: (data: { username: string; password: string }) =>
    api.post('/auth/login', data),
  register: (data: any) =>
    api.post('/auth/register', data),
  getCurrentUser: () =>
    api.get('/auth/me')
}

// 作业相关API
export const assignmentAPI = {
  getList: (params?: any) =>
    api.get('/assignments', { params }),
  getById: (id: number) =>
    api.get(`/assignments/${id}`),
  create: (data: any) =>
    api.post('/assignments', data),
  update: (id: number, data: any) =>
    api.put(`/assignments/${id}`, data),
  delete: (id: number) =>
    api.delete(`/assignments/${id}`)
}

// 提交相关API
export const submissionAPI = {
  getList: (params?: any) =>
    api.get('/submissions', { params }),
  getById: (id: number) =>
    api.get(`/submissions/${id}`),
  submit: (data: any) =>
    api.post('/submissions', data),
  getStats: (assignmentId: number) =>
    api.get(`/submissions/stats/${assignmentId}`)
}

export default api
