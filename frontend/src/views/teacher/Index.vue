<template>
  <div class="teacher-page">
    <el-container>
      <el-header>
        <h2>教师端 - 作业管理</h2>
        <div>
          <span>{{ userStore.user?.real_name }}</span>
          <el-button @click="router.push('/')" size="small" style="margin-left: 20px">
            返回首页
          </el-button>
        </div>
      </el-header>
      <el-main>
        <el-button type="primary" @click="handleCreate" style="margin-bottom: 20px">
          发布新作业
        </el-button>

        <el-table :data="assignments" style="width: 100%">
          <el-table-column prop="title" label="作业标题" />
          <el-table-column prop="class_name" label="班级" />
          <el-table-column prop="deadline" label="截止时间" />
          <el-table-column label="操作" width="300">
            <template #default="{ row }">
              <el-button size="small" @click="viewStats(row)">查看统计</el-button>
              <el-button size="small" @click="viewSubmissions(row)">查看提交</el-button>
              <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-main>
    </el-container>

    <!-- 发布作业对话框 -->
    <el-dialog v-model="createDialogVisible" title="发布作业" width="600px">
      <el-form :model="assignmentForm">
        <el-form-item label="作业标题">
          <el-input v-model="assignmentForm.title" placeholder="请输入作业标题" />
        </el-form-item>
        <el-form-item label="作业描述">
          <el-input
            v-model="assignmentForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入作业描述"
          />
        </el-form-item>
        <el-form-item label="班级ID">
          <el-input v-model.number="assignmentForm.class_id" placeholder="请输入班级ID" />
        </el-form-item>
        <el-form-item label="截止时间">
          <el-date-picker
            v-model="assignmentForm.deadline"
            type="datetime"
            placeholder="选择截止时间"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmCreate" :loading="creating">
          确认发布
        </el-button>
      </template>
    </el-dialog>

    <!-- 统计信息对话框 -->
    <el-dialog v-model="statsDialogVisible" title="作业统计" width="500px">
      <div v-if="stats">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="总人数">{{ stats.total }}</el-descriptions-item>
          <el-descriptions-item label="已提交">{{ stats.submitted }}</el-descriptions-item>
          <el-descriptions-item label="迟交">{{ stats.late }}</el-descriptions-item>
          <el-descriptions-item label="未提交">{{ stats.notSubmitted }}</el-descriptions-item>
          <el-descriptions-item label="提交率" :span="2">
            {{ stats.submissionRate }}%
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>

    <!-- 提交列表对话框 -->
    <el-dialog v-model="submissionsDialogVisible" title="提交列表" width="800px">
      <el-table :data="submissions" style="width: 100%">
        <el-table-column prop="student_name" label="学生姓名" />
        <el-table-column prop="content" label="提交内容" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 'submitted' ? 'success' : 'warning'">
              {{ row.status === 'submitted' ? '已提交' : '迟交' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submitted_at" label="提交时间" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { assignmentAPI, submissionAPI } from '@/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const assignments = ref([])
const createDialogVisible = ref(false)
const statsDialogVisible = ref(false)
const submissionsDialogVisible = ref(false)
const creating = ref(false)
const stats = ref<any>(null)
const submissions = ref([])

const assignmentForm = ref({
  title: '',
  description: '',
  class_id: 1,
  deadline: ''
})

onMounted(() => {
  loadAssignments()
})

const loadAssignments = async () => {
  try {
    const res: any = await assignmentAPI.getList()
    assignments.value = res.data
  } catch (error) {
    ElMessage.error('加载作业列表失败')
  }
}

const handleCreate = () => {
  assignmentForm.value = {
    title: '',
    description: '',
    class_id: 1,
    deadline: ''
  }
  createDialogVisible.value = true
}

const confirmCreate = async () => {
  if (!assignmentForm.value.title || !assignmentForm.value.deadline) {
    ElMessage.warning('请填写完整信息')
    return
  }

  creating.value = true
  try {
    await assignmentAPI.create(assignmentForm.value)
    ElMessage.success('作业发布成功')
    createDialogVisible.value = false
    loadAssignments()
  } catch (error) {
    ElMessage.error('发布失败')
  } finally {
    creating.value = false
  }
}

const viewStats = async (assignment: any) => {
  try {
    const res: any = await submissionAPI.getStats(assignment.id)
    stats.value = res.data
    statsDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载统计信息失败')
  }
}

const viewSubmissions = async (assignment: any) => {
  try {
    const res: any = await submissionAPI.getList({ assignment_id: assignment.id })
    submissions.value = res.data
    submissionsDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载提交列表失败')
  }
}

const handleDelete = async (assignment: any) => {
  try {
    await ElMessageBox.confirm('确定要删除这个作业吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await assignmentAPI.delete(assignment.id)
    ElMessage.success('删除成功')
    loadAssignments()
  } catch (error) {
    // 用户取消或删除失败
  }
}
</script>

<style scoped>
.teacher-page {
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
