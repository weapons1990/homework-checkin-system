import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/student',
    name: 'Student',
    component: () => import('@/views/student/Index.vue'),
    meta: { requiresAuth: true, role: 'student' }
  },
  {
    path: '/teacher',
    name: 'Teacher',
    component: () => import('@/views/teacher/Index.vue'),
    meta: { requiresAuth: true, role: 'teacher' }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/views/admin/Index.vue'),
    meta: { requiresAuth: true, role: 'admin' }
  },
  {
    path: '/parent',
    name: 'Parent',
    component: () => import('@/views/parent/Index.vue'),
    meta: { requiresAuth: true, role: 'parent' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('token')
  const userStore = useUserStore()

  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (to.meta.requiresAuth && token && !userStore.user) {
    // 有token但没有用户数据，先获取用户信息
    try {
      await userStore.fetchUserInfo()
      next()
    } catch (error) {
      // 获取用户信息失败，可能token已过期
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      next('/login')
    }
  } else {
    next()
  }
})

export default router
