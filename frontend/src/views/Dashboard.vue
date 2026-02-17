<template>
  <div class="dashboard">
    <el-container>
      <el-header>
        <h2>学生作业打卡系统</h2>
        <div>
          <span>欢迎，{{ userStore.user?.real_name || userStore.user?.username }}</span>
          <el-button @click="handleLogout" type="danger" size="small" style="margin-left: 20px">
            退出登录
          </el-button>
        </div>
      </el-header>
      <el-main>
        <el-card>
          <h3>欢迎使用学生作业打卡系统</h3>
          <p>请根据您的角色选择相应的功能模块。</p>
          <div class="role-links">
            <el-button v-if="userStore.user?.role === 'student'" type="primary" @click="router.push('/student')">
              进入学生端
            </el-button>
            <el-button v-if="userStore.user?.role === 'teacher'" type="primary" @click="router.push('/teacher')">
              进入教师端
            </el-button>
            <el-button v-if="userStore.user?.role === 'admin'" type="primary" @click="router.push('/admin')">
              进入管理端
            </el-button>
            <el-button v-if="userStore.user?.role === 'parent'" type="primary" @click="router.push('/parent')">
              进入家长端
            </el-button>
          </div>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

onMounted(async () => {
  if (!userStore.user) {
    await userStore.fetchUserInfo()
  }
})

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/login')
}
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: #f0f2f5;
}

.el-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.el-main {
  padding: 20px;
}

.role-links {
  margin-top: 20px;
}

.role-links .el-button {
  margin-right: 10px;
}
</style>
