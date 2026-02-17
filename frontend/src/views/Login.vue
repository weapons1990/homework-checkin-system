<template>
  <div class="login-container">
    <el-card class="login-card">
      <h2>学生作业打卡系统</h2>
      <el-form :model="loginForm" :rules="rules" ref="formRef">
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="用户名"
            prefix-icon="User"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width: 100%" @click="handleLogin" :loading="loading">
            登录
          </el-button>
        </el-form-item>
      </el-form>
      <div class="tips">
        <p>测试账号：</p>
        <p>家长：parent1 / 123456</p>
        <p>学生：student1 / 123456</p>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    const user = await userStore.login(loginForm.username, loginForm.password)
    ElMessage.success('登录成功')

    // 根据角色跳转
    if (user.role === 'student') {
      router.push('/student')
    } else if (user.role === 'teacher') {
      router.push('/teacher')
    } else if (user.role === 'admin') {
      router.push('/admin')
    } else if (user.role === 'parent') {
      router.push('/parent')
    } else {
      router.push('/')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Crimson+Text:wght@400;600;700&family=Lora:wght@400;500;600&display=swap');

.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background:
    linear-gradient(135deg, rgba(222, 184, 135, 0.3) 0%, rgba(210, 180, 140, 0.4) 100%),
    repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(139, 119, 101, 0.03) 2px, rgba(139, 119, 101, 0.03) 4px);
  background-color: #f5ebe0;
  padding: 20px;
  position: relative;
}

.login-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image:
    radial-gradient(circle at 20% 50%, rgba(210, 105, 30, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(160, 82, 45, 0.05) 0%, transparent 50%);
  pointer-events: none;
}

.login-card {
  width: 440px;
  padding: 52px 44px;
  border-radius: 8px;
  box-shadow:
    0 8px 32px rgba(101, 67, 33, 0.12),
    0 2px 8px rgba(101, 67, 33, 0.08);
  background:
    linear-gradient(to bottom, #fefdfb 0%, #faf8f5 100%);
  border: 1px solid rgba(139, 119, 101, 0.15);
  position: relative;
  z-index: 1;
}

.login-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image:
    repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(139, 119, 101, 0.02) 1px, rgba(139, 119, 101, 0.02) 2px);
  pointer-events: none;
  border-radius: 8px;
}

h2 {
  text-align: center;
  margin-bottom: 44px;
  color: #3e2723;
  font-size: 32px;
  font-weight: 700;
  font-family: 'Crimson Text', serif;
  letter-spacing: 0.5px;
  text-shadow: 0 1px 2px rgba(62, 39, 35, 0.1);
}

.tips {
  margin-top: 28px;
  padding: 18px 20px;
  background: linear-gradient(135deg, #fff8e7 0%, #fef5e7 100%);
  border-radius: 6px;
  border-left: 4px solid #d2691e;
  font-size: 13px;
  color: #5d4037;
  line-height: 1.7;
  font-family: 'Lora', serif;
  box-shadow: 0 2px 8px rgba(101, 67, 33, 0.06);
}

.tips p {
  margin: 7px 0;
}

.tips p:first-child {
  font-weight: 600;
  color: #3e2723;
  margin-bottom: 10px;
  font-size: 14px;
}

:deep(.el-form-item) {
  margin-bottom: 26px;
}

:deep(.el-input__wrapper) {
  padding: 13px 18px;
  border-radius: 6px;
  background: #ffffff;
  box-shadow:
    inset 0 1px 3px rgba(101, 67, 33, 0.08),
    0 1px 2px rgba(101, 67, 33, 0.04);
  border: 1px solid rgba(139, 119, 101, 0.2);
  transition: all 0.3s ease;
  font-family: 'Lora', serif;
}

:deep(.el-input__wrapper:hover) {
  border-color: rgba(210, 105, 30, 0.4);
  box-shadow:
    inset 0 1px 3px rgba(101, 67, 33, 0.08),
    0 2px 6px rgba(210, 105, 30, 0.12);
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #d2691e;
  box-shadow:
    inset 0 1px 3px rgba(101, 67, 33, 0.08),
    0 0 0 3px rgba(210, 105, 30, 0.12);
}

:deep(.el-input__inner) {
  color: #3e2723;
  font-family: 'Lora', serif;
}

:deep(.el-button--primary) {
  height: 50px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 6px;
  background: linear-gradient(135deg, #d2691e 0%, #a0522d 100%);
  border: none;
  box-shadow:
    0 4px 12px rgba(210, 105, 30, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  font-family: 'Lora', serif;
  letter-spacing: 0.5px;
}

:deep(.el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow:
    0 6px 20px rgba(210, 105, 30, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  background: linear-gradient(135deg, #cd5c1e 0%, #954d28 100%);
}

:deep(.el-button--primary:active) {
  transform: translateY(0);
  box-shadow:
    0 2px 8px rgba(210, 105, 30, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}
</style>
