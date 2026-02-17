<template>
  <div class="admin-page">
    <el-container>
      <el-header>
        <h2>管理员端</h2>
        <div>
          <span>{{ userStore.user?.real_name }}</span>
          <el-button @click="router.push('/')" size="small" style="margin-left: 20px">
            返回首页
          </el-button>
        </div>
      </el-header>
      <el-main>
        <el-card>
          <h3>管理员功能</h3>
          <p>管理员功能正在开发中...</p>
          <ul>
            <li>用户管理</li>
            <li>班级管理</li>
            <li>系统设置</li>
          </ul>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'

const router = useRouter()
const userStore = useUserStore()
</script>

<style scoped>
.admin-page {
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
</style>
