<template>
  <div class="parent-page">
    <el-container>
      <el-header>
        <h2>家长端 - 打卡管理</h2>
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
        <!-- 学生选择 -->
        <el-card class="student-selector" shadow="hover">
          <div class="selector-content">
            <span class="selector-label">选择学生：</span>
            <el-select v-model="selectedStudentId" @change="loadStudentData" placeholder="请选择学生">
              <el-option
                v-for="student in students"
                :key="student.id"
                :label="student.real_name"
                :value="student.id"
              />
            </el-select>
            <el-button type="primary" size="small" @click="showCreateStudentDialog" style="margin-left: 12px">
              创建学生
            </el-button>
            <el-button size="small" @click="showLinkStudentDialog" style="margin-left: 8px">
              关联现有学生
            </el-button>
          </div>
        </el-card>

        <div v-if="selectedStudentId">
          <!-- 积分统计 -->
          <el-card class="stats-card" shadow="hover">
            <template #header>
              <span>{{ selectedStudentName }} 的积分统计</span>
            </template>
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
                <div class="stat-value">{{ checkinItems.length }}</div>
                <div class="stat-label">打卡项目</div>
              </div>
            </div>
          </el-card>

          <!-- 打卡项目管理 -->
          <el-card class="items-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <span>打卡项目管理</span>
                <el-button type="primary" size="small" @click="showCreateDialog">
                  添加打卡项目
                </el-button>
              </div>
            </template>

            <el-table :data="checkinItems" style="width: 100%">
              <el-table-column prop="group_name" label="分组" width="100" />
              <el-table-column prop="title" label="项目名称" />
              <el-table-column prop="description" label="描述" />
              <el-table-column prop="suggested_minutes" label="建议用时" width="100">
                <template #default="{ row }">
                  <span v-if="row.suggested_minutes > 0">{{ row.suggested_minutes }}分钟</span>
                  <span v-else style="color: #9ca3af;">-</span>
                </template>
              </el-table-column>
              <el-table-column prop="points" label="积分" width="100">
                <template #default="{ row }">
                  <el-tag type="success">{{ row.points }}分</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="is_active" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.is_active ? 'success' : 'info'">
                    {{ row.is_active ? '启用' : '禁用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="180">
                <template #default="{ row }">
                  <el-button type="primary" size="small" @click="showEditDialog(row)">
                    编辑
                  </el-button>
                  <el-button type="danger" size="small" @click="handleDelete(row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>

          <!-- 打卡详情 -->
          <el-card class="details-card" shadow="hover">
            <template #header>
              <span>各项目打卡统计</span>
            </template>
            <el-table :data="stats.item_stats" style="width: 100%">
              <el-table-column prop="title" label="项目名称" />
              <el-table-column prop="points" label="单次积分" width="100">
                <template #default="{ row }">
                  <el-tag type="success">{{ row.points }}分</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="checked_count" label="打卡次数" width="120" />
              <el-table-column prop="earned_points" label="累计积分" width="120">
                <template #default="{ row }">
                  <span class="earned-points">{{ row.earned_points }}分</span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </div>
      </el-main>
    </el-container>

    <!-- 创建/编辑打卡项目对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑打卡项目' : '添加打卡项目'"
      width="500px"
    >
      <el-form :model="itemForm" label-width="80px">
        <el-form-item label="项目名称">
          <el-input v-model="itemForm.title" placeholder="例如：早起、读书、运动" />
        </el-form-item>
        <el-form-item label="分组">
          <div style="display: flex; gap: 8px; width: 100%;">
            <el-select
              v-model="itemForm.group_name"
              placeholder="选择或输入分组名称"
              allow-create
              filterable
              default-first-option
              style="flex: 1;"
            >
              <el-option
                v-for="group in availableGroups"
                :key="group"
                :label="group"
                :value="group"
              />
            </el-select>
          </div>
          <div style="margin-top: 6px; font-size: 12px; color: #78716c;">
            提示：可以直接输入新的分组名称并按回车创建
          </div>
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="itemForm.description"
            type="textarea"
            :rows="3"
            placeholder="项目描述（可选）"
          />
        </el-form-item>
        <el-form-item label="积分">
          <el-input-number v-model="itemForm.points" :min="1" :max="100" />
        </el-form-item>
        <el-form-item label="建议用时">
          <el-input-number v-model="itemForm.suggested_minutes" :min="0" :max="300" />
          <span style="margin-left: 8px; color: #78716c; font-size: 13px;">分钟</span>
        </el-form-item>
        <el-form-item label="状态" v-if="isEdit">
          <el-switch
            v-model="itemForm.is_active"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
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

    <!-- 创建学生对话框 -->
    <el-dialog
      v-model="createStudentDialogVisible"
      title="添加学生"
      width="500px"
    >
      <el-form :model="studentForm" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="studentForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="studentForm.password" type="password" placeholder="请输入密码（至少6位）" />
        </el-form-item>
        <el-form-item label="真实姓名">
          <el-input v-model="studentForm.real_name" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="studentForm.phone" placeholder="请输入手机号（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createStudentDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreateStudent" :loading="createStudentSubmitting">
          创建
        </el-button>
      </template>
    </el-dialog>

    <!-- 关联现有学生对话框 -->
    <el-dialog
      v-model="linkStudentDialogVisible"
      title="关联现有学生"
      width="500px"
    >
      <el-form :model="linkStudentForm" label-width="80px">
        <el-form-item label="学生用户名">
          <el-input v-model="linkStudentForm.username" placeholder="请输入学生的用户名" />
        </el-form-item>
        <div style="margin-top: 8px; font-size: 13px; color: #78716c;">
          提示：输入已存在的学生账号用户名，将该学生关联到您的账号下
        </div>
      </el-form>
      <template #footer>
        <el-button @click="linkStudentDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleLinkStudent" :loading="linkStudentSubmitting">
          关联
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api'

const router = useRouter()
const userStore = useUserStore()

const students = ref<any[]>([])
const selectedStudentId = ref<number | null>(null)
const checkinItems = ref<any[]>([])
const stats = ref({
  total_points: 0,
  total_checkins: 0,
  item_stats: []
})

const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const itemForm = ref({
  id: null,
  title: '',
  description: '',
  points: 5,
  group_name: '其他',
  suggested_minutes: 0,
  is_active: 1
})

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

// 创建学生相关状态
const createStudentDialogVisible = ref(false)
const createStudentSubmitting = ref(false)
const studentForm = ref({
  username: '',
  password: '',
  real_name: '',
  phone: ''
})

// 关联学生相关状态
const linkStudentDialogVisible = ref(false)
const linkStudentSubmitting = ref(false)
const linkStudentForm = ref({
  username: ''
})

const selectedStudentName = computed(() => {
  const student = students.value.find(s => s.id === selectedStudentId.value)
  return student?.real_name || ''
})

const availableGroups = computed(() => {
  // 只从现有项目中提取实际使用的分组
  const groups = new Set<string>()
  checkinItems.value.forEach(item => {
    if (item.group_name) {
      groups.add(item.group_name)
    }
  })
  return Array.from(groups).sort()
})

onMounted(() => {
  loadStudents()
})

const loadStudents = async () => {
  try {
    const res = await api.get('/checkin-items/students')
    if (res.success) {
      students.value = res.data
      if (students.value.length > 0) {
        selectedStudentId.value = students.value[0].id
        loadStudentData()
      }
    }
  } catch (error) {
    ElMessage.error('加载学生列表失败')
  }
}

const loadStudentData = async () => {
  if (!selectedStudentId.value) return
  await Promise.all([
    loadCheckinItems(),
    loadStats()
  ])
}

const loadCheckinItems = async () => {
  try {
    const res = await api.get('/checkin-items')
    if (res.success) {
      // 过滤出当前选中学生的打卡项目
      checkinItems.value = res.data.filter(
        (item: any) => item.student_id === selectedStudentId.value
      )
    }
  } catch (error) {
    ElMessage.error('加载打卡项目失败')
  }
}

const loadStats = async () => {
  try {
    const res = await api.get('/checkin-records/stats', {
      params: { student_id: selectedStudentId.value }
    })
    if (res.success) {
      stats.value = res.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const showCreateDialog = () => {
  isEdit.value = false
  itemForm.value = {
    id: null,
    title: '',
    description: '',
    points: 5,
    group_name: '其他',
    suggested_minutes: 0,
    is_active: 1
  }
  dialogVisible.value = true
}

const showEditDialog = (item: any) => {
  isEdit.value = true
  itemForm.value = {
    id: item.id,
    title: item.title,
    description: item.description || '',
    points: item.points,
    group_name: item.group_name || '其他',
    suggested_minutes: item.suggested_minutes || 0,
    is_active: item.is_active
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!itemForm.value.title) {
    ElMessage.warning('请输入项目名称')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      // 更新
      await api.put(`/checkin-items/${itemForm.value.id}`, itemForm.value)
      ElMessage.success('更新成功')
    } else {
      // 创建
      await api.post('/checkin-items', {
        ...itemForm.value,
        student_id: selectedStudentId.value
      })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadCheckinItems()
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (item: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这个打卡项目吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await api.delete(`/checkin-items/${item.id}`)
    ElMessage.success('删除成功')
    loadCheckinItems()
    loadStats()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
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

// 显示创建学生对话框
const showCreateStudentDialog = () => {
  studentForm.value = {
    username: '',
    password: '',
    real_name: '',
    phone: ''
  }
  createStudentDialogVisible.value = true
}

// 创建学生账号
const handleCreateStudent = async () => {
  if (!studentForm.value.username || !studentForm.value.password || !studentForm.value.real_name) {
    ElMessage.warning('请填写用户名、密码和真实姓名')
    return
  }

  if (studentForm.value.password.length < 6) {
    ElMessage.warning('密码长度不能少于6位')
    return
  }

  createStudentSubmitting.value = true
  try {
    const res = await api.post('/users/students', studentForm.value)
    if (res.success) {
      ElMessage.success('学生账号创建成功')
      createStudentDialogVisible.value = false
      // 重新加载学生列表
      loadStudents()
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '创建学生账号失败')
  } finally {
    createStudentSubmitting.value = false
  }
}

// 显示关联学生对话框
const showLinkStudentDialog = () => {
  linkStudentForm.value = {
    username: ''
  }
  linkStudentDialogVisible.value = true
}

// 关联现有学生
const handleLinkStudent = async () => {
  if (!linkStudentForm.value.username) {
    ElMessage.warning('请输入学生用户名')
    return
  }

  linkStudentSubmitting.value = true
  try {
    const res = await api.post('/users/students/link', linkStudentForm.value)
    if (res.success) {
      ElMessage.success('学生关联成功')
      linkStudentDialogVisible.value = false
      // 重新加载学生列表
      loadStudents()
    }
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '关联学生失败')
  } finally {
    linkStudentSubmitting.value = false
  }
}

const logout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.parent-page {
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

.student-selector {
  margin-bottom: 24px;
  border-radius: 12px;
  border: 1px solid #fde68a;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
}

:deep(.student-selector .el-card__body) {
  padding: 20px 24px;
}

.selector-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.selector-label {
  font-size: 15px;
  font-weight: 600;
  color: #374151;
  min-width: 80px;
}

:deep(.el-select) {
  flex: 1;
  max-width: 300px;
}

:deep(.el-select .el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
}

:deep(.el-select .el-input__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.stats-card {
  margin-bottom: 24px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

:deep(.stats-card .el-card__header) {
  background: linear-gradient(to right, #fafafa 0%, #f5f5f5 100%);
  border-bottom: 2px solid #e5e7eb;
  padding: 16px 24px;
  font-weight: 600;
  color: #1f2937;
  font-size: 15px;
}

.stats-content {
  display: flex;
  justify-content: space-around;
  padding: 32px 20px;
  background: #ffffff;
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
  background: #e5e7eb;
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

.items-card {
  margin-bottom: 24px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

:deep(.items-card .el-card__header) {
  background: linear-gradient(to right, #fafafa 0%, #f5f5f5 100%);
  border-bottom: 2px solid #e5e7eb;
  padding: 16px 24px;
}

.details-card {
  margin-bottom: 24px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

:deep(.details-card .el-card__header) {
  background: linear-gradient(to right, #fafafa 0%, #f5f5f5 100%);
  border-bottom: 2px solid #e5e7eb;
  padding: 16px 24px;
  font-weight: 600;
  color: #1f2937;
  font-size: 15px;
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

:deep(.el-table) {
  border-radius: 0;
  font-size: 14px;
}

:deep(.el-table th.el-table__cell) {
  background: #fafafa;
  color: #374151;
  font-weight: 600;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 2px solid #e5e7eb;
}

:deep(.el-table td.el-table__cell) {
  padding: 16px 12px;
}

:deep(.el-table tr:hover > td) {
  background: #f9fafb !important;
}

:deep(.el-tag) {
  border-radius: 6px;
  padding: 4px 12px;
  font-weight: 500;
  font-size: 12px;
  border: none;
}

:deep(.el-tag--success) {
  background: #d1fae5;
  color: #065f46;
}

:deep(.el-tag--info) {
  background: #e5e7eb;
  color: #4b5563;
}

.earned-points {
  color: #10b981;
  font-weight: 700;
  font-size: 15px;
}

:deep(.el-button) {
  border-radius: 6px;
  font-weight: 500;
  transition: all 0.3s;
  font-size: 13px;
}

:deep(.el-button:hover) {
  transform: translateY(-1px);
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
}

:deep(.el-button--primary:hover) {
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);
}

:deep(.el-button--danger) {
  background: #ef4444;
  border: none;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
}

:deep(.el-button--danger:hover) {
  background: #dc2626;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

:deep(.el-dialog) {
  border-radius: 12px;
  overflow: hidden;
}

:deep(.el-dialog__header) {
  background: linear-gradient(to right, #fafafa 0%, #f5f5f5 100%);
  padding: 20px 24px;
  border-bottom: 2px solid #e5e7eb;
}

:deep(.el-dialog__title) {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

:deep(.el-dialog__body) {
  padding: 24px;
}

:deep(.el-form-item__label) {
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
}

:deep(.el-textarea__inner) {
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

:deep(.el-textarea__inner:hover) {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

:deep(.el-textarea__inner:focus) {
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
}

:deep(.el-input-number) {
  width: 100%;
}

:deep(.el-input-number .el-input__wrapper) {
  border-radius: 8px;
}

:deep(.el-switch) {
  --el-switch-on-color: #f59e0b;
}
</style>
