<template>
  <div class="student-page">
    <el-container>
      <el-header>
        <h2>学生端 - 每日打卡</h2>
        <div style="display: flex; align-items: center; gap: 12px;">
          <el-avatar :size="40" :src="userStore.user?.avatar" />
          <span>{{ userStore.user?.real_name }}</span>
          <el-button @click="showProfileDialog" size="small">
            个人资料
          </el-button>
          <el-button @click="logout" size="small">
            退出登录
          </el-button>
        </div>
      </el-header>
      <el-main>
        <!-- 积分统计 -->
        <el-card class="stats-card" shadow="hover">
          <div class="stats-content">
            <div class="stat-item">
              <div class="stat-value">{{ stats.total_points }}</div>
              <div class="stat-label">总积分</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ stats.total_checkins }}</div>
              <div class="stat-label">打卡次数</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ items.length }}</div>
              <div class="stat-label">打卡项目</div>
            </div>
          </div>
        </el-card>

        <!-- 打卡表格 -->
        <el-card class="table-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>打卡表格</span>
              <el-button-group>
                <el-button size="small" @click="changeWeek(-1)">上一周</el-button>
                <el-button size="small" @click="changeWeek(1)">下一周</el-button>
                <el-button size="small" @click="goToToday">今天</el-button>
              </el-button-group>
            </div>
          </template>

          <div class="checkin-table-wrapper">
            <table class="checkin-table">
              <thead>
                <tr>
                  <th class="item-column">打卡项目</th>
                  <th v-for="date in dateList" :key="date.date" :class="{ 'today-column': date.isToday }">
                    <div class="date-header">
                      <div class="weekday">{{ date.weekday }}</div>
                      <div class="date">{{ date.display }}</div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in items" :key="item.id">
                  <td class="item-column">
                    <div class="item-info">
                      <div class="item-title">{{ item.title }}</div>
                      <div class="item-meta">
                        <span class="item-group">{{ item.group_name }}</span>
                        <span class="item-points">{{ item.points }}分</span>
                        <span v-if="item.suggested_minutes > 0" class="item-time">
                          建议{{ item.suggested_minutes }}分钟
                        </span>
                      </div>
                    </div>
                  </td>
                  <td
                    v-for="date in dateList"
                    :key="date.date"
                    :class="{ 'today-column': date.isToday, 'checked': isChecked(item.id, date.date) }"
                    @click="handleCellClick(item, date.date)"
                    class="checkin-cell"
                  >
                    <div class="cell-content">
                      <el-icon v-if="isChecked(item.id, date.date)" class="check-icon">
                        <Check />
                      </el-icon>
                      <div v-if="isChecked(item.id, date.date) && getActualMinutes(item.id, date.date) > 0" class="actual-time">
                        {{ getActualMinutes(item.id, date.date) }}分钟
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-main>
    </el-container>

    <!-- 打卡用时对话框 -->
    <el-dialog
      v-model="timeDialogVisible"
      title="记录用时"
      width="400px"
    >
      <div style="margin-bottom: 16px;">
        <div style="font-size: 14px; color: #6b7280; margin-bottom: 8px;">
          打卡项目：<strong style="color: #1f2937;">{{ currentItem?.title }}</strong>
        </div>
        <div v-if="currentItem?.suggested_minutes > 0" style="font-size: 13px; color: #78716c;">
          建议用时：{{ currentItem.suggested_minutes }}分钟
        </div>
      </div>
      <el-form label-width="80px">
        <el-form-item label="实际用时">
          <el-input-number
            v-model="actualMinutes"
            :min="0"
            :max="300"
            style="width: 100%;"
          />
          <span style="margin-left: 8px; color: #78716c; font-size: 13px;">分钟</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="timeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmCheckin" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 个人资料对话框 -->
    <el-dialog
      v-model="profileDialogVisible"
      title="个人资料"
      width="500px"
    >
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本资料" name="profile">
          <el-form :model="profileForm" label-width="80px">
            <el-form-item label="头像">
              <div style="display: flex; align-items: center; gap: 16px;">
                <el-avatar :size="80" :src="avatarPreview || userStore.user?.avatar" />
                <el-upload
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="handleAvatarChange"
                  accept="image/*"
                >
                  <el-button size="small">选择图片</el-button>
                </el-upload>
              </div>
              <div style="margin-top: 8px; font-size: 12px; color: #78716c;">
                支持 jpg、png、gif 格式，文件大小不超过 5MB
              </div>
            </el-form-item>
            <el-form-item label="用户名">
              <el-input v-model="profileForm.username" placeholder="请输入用户名" />
            </el-form-item>
            <el-form-item label="真实姓名">
              <el-input v-model="profileForm.real_name" placeholder="请输入真实姓名" />
            </el-form-item>
            <el-form-item label="手机号">
              <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-form>
          <div style="text-align: right; margin-top: 20px;">
            <el-button @click="profileDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="handleUpdateProfile" :loading="profileSubmitting">
              保存
            </el-button>
          </div>
        </el-tab-pane>
        <el-tab-pane label="修改密码" name="password">
          <el-form :model="passwordForm" label-width="80px">
            <el-form-item label="旧密码">
              <el-input v-model="passwordForm.old_password" type="password" placeholder="请输入旧密码" />
            </el-form-item>
            <el-form-item label="新密码">
              <el-input v-model="passwordForm.new_password" type="password" placeholder="请输入新密码（至少6位）" />
            </el-form-item>
            <el-form-item label="确认密码">
              <el-input v-model="passwordForm.confirm_password" type="password" placeholder="请再次输入新密码" />
            </el-form-item>
          </el-form>
          <div style="text-align: right; margin-top: 20px;">
            <el-button @click="profileDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="handleChangePassword" :loading="passwordSubmitting">
              修改密码
            </el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { ElMessage } from 'element-plus'
import { Check } from '@element-plus/icons-vue'
import api from '@/api'

const router = useRouter()
const userStore = useUserStore()

const items = ref<any[]>([])
const records = ref<any>({})
const stats = ref({
  total_points: 0,
  total_checkins: 0
})

const currentWeekStart = ref(new Date())
const timeDialogVisible = ref(false)
const currentItem = ref<any>(null)
const currentDate = ref('')
const actualMinutes = ref(0)
const submitting = ref(false)

// 个人资料相关状态
const profileDialogVisible = ref(false)
const activeTab = ref('profile')
const profileSubmitting = ref(false)
const passwordSubmitting = ref(false)
const avatarFile = ref<File | null>(null)
const avatarPreview = ref('')
const profileForm = ref({
  username: '',
  real_name: '',
  phone: '',
  email: ''
})
const passwordForm = ref({
  old_password: '',
  new_password: '',
  confirm_password: ''
})

// 生成日期列表（7天）
const dateList = computed(() => {
  const dates = []
  const start = new Date(currentWeekStart.value)
  start.setHours(0, 0, 0, 0)

  for (let i = 0; i < 7; i++) {
    const date = new Date(start)
    date.setDate(start.getDate() + i)

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const isToday = date.getTime() === today.getTime()

    dates.push({
      date: formatDate(date),
      display: `${date.getMonth() + 1}/${date.getDate()}`,
      weekday: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()],
      isToday
    })
  }

  return dates
})

onMounted(() => {
  goToToday()
  loadData()
})

const goToToday = () => {
  const today = new Date()
  // 设置为本周一
  const day = today.getDay()
  const diff = day === 0 ? -6 : 1 - day
  today.setDate(today.getDate() + diff)
  today.setHours(0, 0, 0, 0)
  currentWeekStart.value = today
}

const changeWeek = (offset: number) => {
  const newDate = new Date(currentWeekStart.value)
  newDate.setDate(newDate.getDate() + offset * 7)
  currentWeekStart.value = newDate
  loadData()
}

const loadData = async () => {
  await Promise.all([
    loadCheckinTable(),
    loadStats()
  ])
}

const loadCheckinTable = async () => {
  try {
    const startDate = dateList.value[0].date
    const endDate = dateList.value[dateList.value.length - 1].date

    const res = await api.get('/checkin-records/table', {
      params: { start_date: startDate, end_date: endDate }
    })

    if (res.success) {
      items.value = res.data.items
      records.value = res.data.records
    }
  } catch (error) {
    ElMessage.error('加载打卡数据失败')
  }
}

const loadStats = async () => {
  try {
    const res = await api.get('/checkin-records/stats')
    if (res.success) {
      stats.value = res.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const isChecked = (itemId: number, date: string) => {
  const key = `${itemId}_${date}`
  const record = records.value[key]
  return record && record.status === 'checked'
}

const getActualMinutes = (itemId: number, date: string) => {
  const key = `${itemId}_${date}`
  const record = records.value[key]
  return record?.actual_minutes || 0
}

const handleCellClick = (item: any, date: string) => {
  const checked = isChecked(item.id, date)

  if (checked) {
    // 已打卡，直接取消
    toggleCheckin(item.id, date, 0)
  } else {
    // 未打卡，显示对话框输入用时
    currentItem.value = item
    currentDate.value = date
    actualMinutes.value = item.suggested_minutes || 0
    timeDialogVisible.value = true
  }
}

const confirmCheckin = async () => {
  if (!currentItem.value || !currentDate.value) return

  submitting.value = true
  try {
    await toggleCheckin(currentItem.value.id, currentDate.value, actualMinutes.value)
    timeDialogVisible.value = false
  } finally {
    submitting.value = false
  }
}

const toggleCheckin = async (itemId: number, date: string, minutes: number) => {
  try {
    const res = await api.post('/checkin-records/toggle', {
      item_id: itemId,
      checkin_date: date,
      actual_minutes: minutes
    })

    if (res.success) {
      // 更新本地记录
      const key = `${itemId}_${date}`
      records.value[key] = {
        status: res.data.status,
        actual_minutes: res.data.actual_minutes || 0
      }

      // 重新加载统计
      loadStats()

      ElMessage.success(res.data.status === 'checked' ? '打卡成功' : '已取消打卡')
    }
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const formatDate = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 显示个人资料对话框
const showProfileDialog = () => {
  // 加载当前用户信息
  profileForm.value = {
    username: userStore.user?.username || '',
    real_name: userStore.user?.real_name || '',
    phone: userStore.user?.phone || '',
    email: userStore.user?.email || ''
  }
  // 重置密码表单
  passwordForm.value = {
    old_password: '',
    new_password: '',
    confirm_password: ''
  }
  // 重置头像相关状态
  avatarFile.value = null
  avatarPreview.value = ''
  activeTab.value = 'profile'
  profileDialogVisible.value = true
}

// 处理头像选择
const handleAvatarChange = (file: any) => {
  const rawFile = file.raw
  if (!rawFile) return

  // 验证文件类型
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(rawFile.type)) {
    ElMessage.error('只支持 jpg、png、gif、webp 格式的图片')
    return
  }

  // 验证文件大小（5MB）
  if (rawFile.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 5MB')
    return
  }

  avatarFile.value = rawFile
  // 生成预览
  const reader = new FileReader()
  reader.onload = (e) => {
    avatarPreview.value = e.target?.result as string
  }
  reader.readAsDataURL(rawFile)
}

// 更新个人资料
const handleUpdateProfile = async () => {
  if (!profileForm.value.real_name) {
    ElMessage.warning('请输入真实姓名')
    return
  }

  profileSubmitting.value = true
  try {
    // 先上传头像（如果有）
    if (avatarFile.value) {
      const formData = new FormData()
      formData.append('avatar', avatarFile.value)
      const avatarRes = await api.post('/users/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      if (avatarRes.success) {
        // 更新store中的用户信息
        userStore.user = avatarRes.data
      }
    }

    // 更新基本资料
    const res = await api.put('/users/profile', profileForm.value)
    if (res.success) {
      ElMessage.success('资料更新成功')
      // 更新store中的用户信息
      userStore.user = res.data
      profileDialogVisible.value = false
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '更新资料失败')
  } finally {
    profileSubmitting.value = false
  }
}

// 修改密码
const handleChangePassword = async () => {
  if (!passwordForm.value.old_password || !passwordForm.value.new_password) {
    ElMessage.warning('请输入旧密码和新密码')
    return
  }

  if (passwordForm.value.new_password.length < 6) {
    ElMessage.warning('新密码长度不能少于6位')
    return
  }

  if (passwordForm.value.new_password !== passwordForm.value.confirm_password) {
    ElMessage.warning('两次输入的新密码不一致')
    return
  }

  passwordSubmitting.value = true
  try {
    const res = await api.put('/users/password', {
      old_password: passwordForm.value.old_password,
      new_password: passwordForm.value.new_password
    })
    if (res.success) {
      ElMessage.success('密码修改成功，请重新登录')
      // 清空密码表单
      passwordForm.value = {
        old_password: '',
        new_password: '',
        confirm_password: ''
      }
      profileDialogVisible.value = false
      // 退出登录
      setTimeout(() => {
        logout()
      }, 1500)
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '修改密码失败')
  } finally {
    passwordSubmitting.value = false
  }
}

const logout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.student-page {
  min-height: 100vh;
  background: linear-gradient(to bottom, #fef3c7 0%, #fef9e7 100%);
}

.el-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border-bottom: 1px solid #f3f4f6;
  height: 70px;
  padding: 0 32px;
}

.el-header h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  letter-spacing: -0.3px;
}

.el-header span {
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
}

.el-main {
  padding: 32px;
  max-width: 1400px;
  margin: 0 auto;
}

.stats-card {
  margin-bottom: 24px;
  border-radius: 12px;
  border: 1px solid #fde68a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.stats-content {
  display: flex;
  justify-content: space-around;
  padding: 32px 20px;
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
}

.stat-item {
  text-align: center;
  position: relative;
}

.stat-item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: -40px;
  top: 50%;
  transform: translateY(-50%);
  width: 1px;
  height: 40px;
  background: #fde68a;
}

.stat-value {
  font-size: 42px;
  font-weight: 700;
  color: #f59e0b;
  margin-bottom: 8px;
  line-height: 1;
  text-shadow: 0 2px 4px rgba(245, 158, 11, 0.1);
}

.stat-label {
  font-size: 14px;
  color: #78716c;
  font-weight: 500;
  letter-spacing: 0.3px;
}

.table-card {
  margin-bottom: 24px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

:deep(.table-card .el-card__header) {
  background: #ffffff;
  border-bottom: 2px solid #f3f4f6;
  padding: 20px 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

:deep(.el-button-group .el-button) {
  border-radius: 6px;
  font-size: 13px;
  padding: 8px 16px;
  font-weight: 500;
}

:deep(.el-button-group .el-button:first-child) {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

:deep(.el-button-group .el-button:last-child) {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

:deep(.el-button-group .el-button:not(:first-child):not(:last-child)) {
  border-radius: 0;
}

.checkin-table-wrapper {
  overflow-x: auto;
  padding: 24px;
  background: #ffffff;
}

.checkin-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  background: #ffffff;
}

.checkin-table th,
.checkin-table td {
  border: 1px solid #e5e7eb;
  padding: 16px;
  text-align: center;
}

.checkin-table th {
  background: linear-gradient(to bottom, #fafafa 0%, #f5f5f5 100%);
  font-weight: 600;
  color: #374151;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 2px solid #d1d5db;
}

.checkin-table th:first-child {
  border-top-left-radius: 8px;
}

.checkin-table th:last-child {
  border-top-right-radius: 8px;
}

.checkin-table tbody tr:last-child td:first-child {
  border-bottom-left-radius: 8px;
}

.checkin-table tbody tr:last-child td:last-child {
  border-bottom-right-radius: 8px;
}

.item-column {
  min-width: 180px;
  text-align: left !important;
  background: #fafafa;
  font-weight: 500;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.item-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
}

.item-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.item-group {
  font-size: 11px;
  color: #8b7765;
  background: #f5ebe0;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.item-points {
  font-size: 12px;
  color: #10b981;
  font-weight: 600;
  display: inline-block;
  padding: 2px 8px;
  background: #d1fae5;
  border-radius: 4px;
  width: fit-content;
}

.item-time {
  font-size: 11px;
  color: #8b7765;
  font-weight: 500;
}

.date-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.weekday {
  font-size: 11px;
  color: #9ca3af;
  font-weight: 500;
}

.date {
  font-size: 14px;
  color: #1f2937;
  font-weight: 600;
}

.today-column {
  background: linear-gradient(to bottom, #fef3c7 0%, #fde68a 100%) !important;
  position: relative;
}

.today-column::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: #f59e0b;
}

.checkin-cell {
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 90px;
  background: #ffffff;
  position: relative;
}

.checkin-cell:hover {
  background: #f9fafb;
  transform: scale(1.02);
}

.checkin-cell.checked {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
}

.checkin-cell.checked:hover {
  background: linear-gradient(135deg, #059669 0%, #047857 100%) !important;
  transform: scale(1.02);
}

.cell-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 50px;
}

.check-icon {
  font-size: 28px;
  color: #ffffff;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.actual-time {
  font-size: 11px;
  color: #ffffff;
  margin-top: 4px;
  font-weight: 500;
  opacity: 0.95;
}

:deep(.el-button) {
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.3s;
}

:deep(.el-button:hover) {
  transform: translateY(-1px);
}
</style>
