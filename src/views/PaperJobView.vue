<template>
  <div class="paper-job-view">
    <section class="job-panel">
      <el-page-header content="DOCX 闭环任务" @back="router.push('/upload')" />

      <div class="job-body">
        <el-result
          :icon="resultIcon"
          :title="progressInfo.title"
          :sub-title="visibleSubtitle"
        >
          <template #extra>
            <div class="progress-card">
              <div class="progress-header">
                <span>{{ progressInfo.stageText }}</span>
                <strong>{{ progressInfo.percentage }}%</strong>
              </div>
              <el-progress
                :percentage="progressInfo.percentage"
                :status="progressInfo.progressStatus"
                :stroke-width="10"
              />
              <p class="progress-hint">{{ progressHint }}</p>
            </div>

            <div class="job-meta">
              <el-tag :type="statusTagType">{{ progressInfo.statusText }}</el-tag>
              <el-tag type="info">{{ progressInfo.stageText }}</el-tag>
              <el-tag v-if="elapsedSeconds > 0" type="warning">已等待 {{ elapsedSeconds }} 秒</el-tag>
            </div>

            <div class="job-actions">
              <el-button :loading="running" type="primary" @click="startJob">
                {{ running ? '处理中...' : '重新运行任务' }}
              </el-button>
              <el-button v-if="canDownload" type="success" :loading="downloading" @click="downloadResult">
                下载修正稿
              </el-button>
              <el-button @click="router.push('/history')">查看历史</el-button>
            </div>
          </template>
        </el-result>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { downloadPaperJob, getPaperJob, runPaperJob } from '../api/paper'
import { getPaperJobProgress } from '../utils/paperJobProgress'

const route = useRoute()
const router = useRouter()
const jobId = computed(() => route.params.jobId)
const job = ref(null)
const running = ref(false)
const downloading = ref(false)
const errorMessage = ref('')
const optimisticProgress = ref(8)
const elapsedSeconds = ref(0)
const autoDownloadAttempted = ref(false)
let pollTimer = null
let progressTimer = null

const normalizedJob = (payload) => payload?.job || payload?.data?.job || payload

const autoDownloadRequested = computed(() => route.query.auto_download === 'true')

const progressInfo = computed(() => {
  if (errorMessage.value) {
    return {
      percentage: 100,
      title: '任务处理失败',
      subtitle: errorMessage.value,
      statusText: '处理失败',
      stageText: '执行失败',
      progressStatus: 'exception',
      isTerminal: true,
      canAutoDownload: false
    }
  }
  return getPaperJobProgress(job.value, {
    running: running.value,
    fallbackPercentage: optimisticProgress.value
  })
})

const canDownload = computed(() => progressInfo.value.canAutoDownload)

const resultIcon = computed(() => {
  if (errorMessage.value) return 'error'
  if (canDownload.value) return 'success'
  if (job.value?.status === 'manual_review') return 'warning'
  return 'info'
})

const visibleSubtitle = computed(() => progressInfo.value.subtitle)

const statusTagType = computed(() => {
  if (errorMessage.value) return 'danger'
  if (canDownload.value) return 'success'
  if (job.value?.status === 'manual_review') return 'warning'
  return 'info'
})

const progressHint = computed(() => {
  if (canDownload.value) {
    if (job.value?.status === 'manual_review') {
      return autoDownloadRequested.value ? '待复核草稿已生成，正在尝试自动下载。' : '待复核草稿已生成，可点击下载后继续人工调整。'
    }
    return autoDownloadRequested.value ? '处理完成，正在尝试自动下载。' : '处理完成，可点击下载修正稿。'
  }
  if (job.value?.status === 'manual_review') {
    return '自动处理已结束，但复检未通过；当前不会自动下载，请进入历史查看或重新运行。'
  }
  if (running.value) {
    return '处理时间取决于 DOCX 页数和模板复杂度，页面会持续刷新状态。'
  }
  return '任务尚未完成，可重新运行或查看历史记录。'
})

const loadJob = async () => {
  const payload = await getPaperJob(jobId.value)
  job.value = normalizedJob(payload)
  await maybeAutoDownload()
}

const maybeAutoDownload = async () => {
  if (!autoDownloadRequested.value || autoDownloadAttempted.value || !canDownload.value) return
  autoDownloadAttempted.value = true
  await downloadResult()
}

const startProgressTimer = () => {
  stopProgressTimer()
  elapsedSeconds.value = 0
  optimisticProgress.value = Math.max(optimisticProgress.value, 12)
  progressTimer = window.setInterval(() => {
    elapsedSeconds.value += 1
    if (!running.value) return
    const ceiling = elapsedSeconds.value > 90 ? 96 : 88
    if (optimisticProgress.value < ceiling) {
      optimisticProgress.value += elapsedSeconds.value < 20 ? 3 : 1
    }
  }, 1000)
}

const stopProgressTimer = () => {
  if (progressTimer) {
    window.clearInterval(progressTimer)
    progressTimer = null
  }
}

const startPolling = () => {
  stopPolling()
  pollTimer = window.setInterval(async () => {
    try {
      await loadJob()
      if (progressInfo.value.isTerminal || canDownload.value) {
        stopPolling()
        stopProgressTimer()
        running.value = false
      }
    } catch (error) {
      stopPolling()
      stopProgressTimer()
      running.value = false
      errorMessage.value = error?.response?.data?.msg || error.message || '任务状态获取失败'
    }
  }, 3000)
}

const stopPolling = () => {
  if (pollTimer) {
    window.clearInterval(pollTimer)
    pollTimer = null
  }
}

const startJob = async () => {
  if (!jobId.value) {
    errorMessage.value = '任务 ID 缺失'
    return
  }
  running.value = true
  errorMessage.value = ''
  optimisticProgress.value = 12
  startProgressTimer()
  try {
    const payload = await runPaperJob(jobId.value)
    job.value = normalizedJob(payload)
    await maybeAutoDownload()
    if (!progressInfo.value.isTerminal && !canDownload.value) {
      startPolling()
    }
  } catch (error) {
    errorMessage.value = error?.response?.data?.msg || error.message || '任务运行失败'
  } finally {
    if (progressInfo.value.isTerminal || canDownload.value || errorMessage.value) {
      running.value = false
      stopProgressTimer()
    }
  }
}

const downloadResult = async () => {
  downloading.value = true
  try {
    const response = await downloadPaperJob(jobId.value)
    const blob = response?.data instanceof Blob ? response.data : response
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `paper-${jobId.value}.docx`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
    ElMessage.success('修正稿下载已开始')
  } catch (error) {
    ElMessage.error(error?.response?.data?.msg || error.message || '下载失败')
  } finally {
    downloading.value = false
  }
}

onMounted(async () => {
  await startJob()
})

onBeforeUnmount(() => {
  stopPolling()
  stopProgressTimer()
})
</script>

<style scoped>
/* 靛蓝学术风任务进度页 */
.paper-job-view {
  min-height: 100vh;
  padding: 56px 20px;
  background: transparent;
}

.job-panel {
  max-width: 960px;
  margin: 0 auto;
  padding: 28px;
  border-radius: var(--radius-xl);
  background: var(--bg-card);
  border: 1px solid var(--border-base);
  box-shadow: var(--shadow-lg);
}

.job-body {
  padding: 36px 0 16px;
}

.progress-card {
  width: min(520px, 100%);
  margin: 0 auto 18px;
  text-align: left;
}

.progress-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 10px;
  color: var(--text-base);
  font-size: 15px;
}

.progress-header strong {
  color: var(--color-primary);
  font-size: 22px;
}

.progress-hint {
  margin: 10px 0 0;
  color: var(--text-muted);
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
}

.job-meta,
.job-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.job-actions {
  margin-top: 20px;
}
</style>
