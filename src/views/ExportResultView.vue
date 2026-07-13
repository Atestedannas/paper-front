<template>
  <div class="export-view">
    <div class="export-workbench">
      <header class="export-heading">
        <p class="eyebrow">EXPORT CENTER</p>
        <h1>整洁的导出</h1>
        <p>一键导出修正版 DOCX · 检查报告 · 格式对比记录</p>
      </header>

      <section class="stats-grid" aria-label="修正统计">
        <article class="stat-tile"><strong class="green">{{ fixedCount }}</strong><span>已修正问题</span></article>
        <article class="stat-tile"><strong class="blue">{{ pendingCount }}</strong><span>需人工确认</span></article>
        <article class="stat-tile"><strong class="purple">{{ complianceRate }}%</strong><span>格式合规率</span></article>
        <article class="stat-tile"><strong class="orange">4</strong><span>可导出格式</span></article>
      </section>

      <div class="export-grid">
        <aside class="options-panel">
          <div class="panel-title"><el-icon><Download /></el-icon><h2>导出选项</h2></div>
          <button v-for="option in exportOptions" :key="option.value" type="button" class="export-option" :class="{ selected: selectedExport === option.value }" @click="selectedExport = option.value">
            <span class="option-icon" :class="option.tone"><el-icon><component :is="option.icon" /></el-icon></span>
            <span class="option-copy"><strong>{{ option.title }}</strong><small>{{ option.description }}</small></span>
            <el-icon v-if="selectedExport === option.value" class="selected-icon"><CircleCheckFilled /></el-icon>
          </button>

          <div class="export-settings">
            <label><span>文件名</span><el-input v-model="fileName" /></label>
            <label class="switch-row"><span>包含封面</span><el-switch v-model="includeCover" /></label>
            <label class="switch-row"><span>附修正说明</span><el-switch v-model="includeNotes" /></label>
          </div>

          <el-button class="export-button" type="primary" :loading="exporting" :icon="Download" @click="executeSelectedExport">立即导出</el-button>
          <el-progress v-if="exporting" :percentage="progressPercentage" :status="progressStatus" :stroke-width="6" />
        </aside>

        <main class="preview-column">
          <section class="preview-panel">
            <div class="panel-title preview-title"><div><el-icon><Document /></el-icon><h2>修正版预览</h2></div><span class="ready-chip">已就绪</span></div>
            <div class="document-preview">
              <div class="paper-page">
                <h3>{{ paperInfo.title || '论文标题' }}</h3>
                <p class="paper-school">{{ paperInfo.school || '论文格式修改系统' }}</p>
                <div class="paper-divider"></div>
                <h4>摘 要</h4>
                <p>系统已完成论文结构识别、样式检查与自动修正。导出的修正版保留原始论文内容，并应用所选学校模板规范。</p>
                <h4>1. 引言</h4>
                <p>下方展示部分修正摘要。完整内容与格式差异可在导出的检查报告中查看。</p>
                <div v-for="(item, index) in previewCorrections" :key="index" class="correction-note"><el-icon><CircleCheckFilled /></el-icon><span>{{ correctionLabel(item, index) }}</span></div>
                <div v-if="!previewCorrections.length" class="correction-note"><el-icon><CircleCheckFilled /></el-icon><span>文档结构和基础样式已完成检查</span></div>
              </div>
            </div>
          </section>

          <section class="summary-panel">
            <div class="panel-title"><el-icon><DataAnalysis /></el-icon><h2>修正摘要</h2></div>
            <div class="summary-grid">
              <div><strong class="green">{{ fixedCount }}</strong><span>已自动修正</span></div>
              <div><strong class="orange">{{ pendingCount }}</strong><span>待确认</span></div>
              <div><strong class="blue">{{ differenceCount }}</strong><span>格式差异</span></div>
              <div><strong class="purple">{{ complianceRate }}%</strong><span>合规率</span></div>
            </div>
          </section>
        </main>
      </div>

      <div class="bottom-actions"><el-button @click="router.push({ name: 'format-correction', params: { paperId } })">返回修正</el-button><el-button @click="router.push('/history')">查看历史</el-button></div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CircleCheckFilled, Coin, DataAnalysis, Document, Download, Monitor } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { exportCheckReport, exportCheckReportHtml, exportCorrectedPaper, getCheckResult, getFormatComparison, getPaperById, getPaperFile } from '../api/paper'

const route = useRoute()
const router = useRouter()
const paperId = ref(route.params.paperId)
const latestCheckResultId = ref('')
const comparisonData = ref({ differences: [], corrections: [] })
const paperInfo = ref({ title: '', fileType: '', uploadTime: '', checkTime: '', status: '', school: '' })
const fileName = ref('论文修正版')
const includeCover = ref(true)
const includeNotes = ref(false)
const selectedExport = ref('corrected')
const exporting = ref(false)
const progressPercentage = ref(0)
const progressStatus = ref('')

const exportOptions = [
  { value: 'corrected', title: '修正版 DOCX', description: '完整格式已修正的 Word 文档', icon: Document, tone: 'blue-soft' },
  { value: 'original', title: '原始 DOCX', description: '保留上传时的原始论文', icon: Document, tone: 'red-soft' },
  { value: 'html', title: 'HTML 检查报告', description: '可在浏览器中直接查看', icon: Monitor, tone: 'yellow-soft' },
  { value: 'json', title: '差异数据 JSON', description: '供二次处理或系统集成', icon: Coin, tone: 'purple-soft' }
]

const corrections = computed(() => comparisonData.value.corrections || [])
const differences = computed(() => comparisonData.value.differences || [])
const fixedCount = computed(() => corrections.value.filter(item => item.is_applied ?? item.isApplied ?? true).length)
const pendingCount = computed(() => corrections.value.filter(item => !(item.is_applied ?? item.isApplied ?? true)).length)
const differenceCount = computed(() => differences.value.length)
const complianceRate = computed(() => {
  const total = fixedCount.value + pendingCount.value + differenceCount.value
  return total ? Math.max(0, Math.round((1 - pendingCount.value / total) * 1000) / 10) : 100
})
const previewCorrections = computed(() => corrections.value.slice(0, 3))

const correctionLabel = (item, index) => item.description || item.message || item.correction_type || `格式问题 ${index + 1} 已修正`
const normalizeCheckResult = result => Array.isArray(result) ? result[0] : result
const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob)
  const link = Object.assign(document.createElement('a'), { href: url, download: filename })
  link.click(); URL.revokeObjectURL(url)
}

const exportCorrected = async () => {
  const response = await exportCorrectedPaper(paperId.value)
  downloadBlob(response?.data instanceof Blob ? response.data : response, `${fileName.value || '论文修正版'}.docx`)
}
const exportOriginal = async () => {
  const response = await getPaperFile(paperId.value)
  downloadBlob(response?.data instanceof Blob ? response.data : response, `原始论文_${paperInfo.value.title || paperId.value}.docx`)
}
const exportHtml = async () => {
  if (!latestCheckResultId.value) throw new Error('暂无检查结果，无法导出报告')
  const response = await exportCheckReportHtml(paperId.value, { check_result_id: latestCheckResultId.value, include_cover: includeCover.value, include_notes: includeNotes.value })
  downloadBlob(response?.data instanceof Blob ? response.data : response, `${fileName.value || '格式检查报告'}.html`)
}
const exportJson = async () => {
  if (!latestCheckResultId.value) throw new Error('暂无检查结果，无法导出差异数据')
  const response = await exportCheckReport(paperId.value, { check_result_id: latestCheckResultId.value, format: 'json' })
  downloadBlob(response?.data instanceof Blob ? response.data : response, `${fileName.value || '格式差异'}.json`)
}

const executeSelectedExport = async () => {
  exporting.value = true; progressPercentage.value = 24; progressStatus.value = ''
  try {
    if (selectedExport.value === 'corrected') await exportCorrected()
    if (selectedExport.value === 'original') await exportOriginal()
    if (selectedExport.value === 'html') await exportHtml()
    if (selectedExport.value === 'json') await exportJson()
    progressPercentage.value = 100; progressStatus.value = 'success'; ElMessage.success('导出已开始')
  } catch (error) { progressPercentage.value = 100; progressStatus.value = 'exception'; ElMessage.error(`导出失败：${error.message}`) }
  finally { window.setTimeout(() => { exporting.value = false; progressPercentage.value = 0; progressStatus.value = '' }, 700) }
}

const loadExportData = async () => {
  if (!paperId.value) return
  if (import.meta.env.DEV && route.query.ui_preview === '1') {
    paperInfo.value = { title: '基于深度学习的图像分类研究', fileType: 'docx', status: 'corrected', school: '北京理工大学 · 计算机科学与技术学院' }
    fileName.value = '修正版_基于深度学习的图像分类研究'
    latestCheckResultId.value = 'preview-result'
    comparisonData.value = {
      differences: [{ type: 'font' }, { type: 'spacing' }],
      corrections: [
        { description: '标题字号：已修正 16pt → 14pt', is_applied: true },
        { description: '正文行距：已统一为 1.5 倍', is_applied: true },
        { description: '目录页码：已自动更新', is_applied: true }
      ]
    }
    return
  }
  try {
    const paper = await getPaperById(paperId.value)
    paperInfo.value = { title: paper?.title || paper?.file_name || '未命名论文', fileType: paper?.file_type || 'docx', uploadTime: paper?.created_at || '', checkTime: paper?.updated_at || '', status: paper?.status || '', school: paper?.selected_template?.name || '' }
    fileName.value = `${paperInfo.value.title}_修正版`
    const latest = normalizeCheckResult(await getCheckResult(paperId.value))
    if (!latest?.id) return
    latestCheckResultId.value = latest.id
    const comparison = await getFormatComparison(paperId.value, latest.id)
    comparisonData.value = { differences: comparison?.differences || [], corrections: comparison?.corrections || [] }
  } catch (error) { ElMessage.error(`加载导出数据失败：${error.message}`) }
}

onMounted(loadExportData)
</script>

<style scoped>
.export-view { min-height: calc(100vh - 64px); padding: 48px 24px 72px; background: #f5f7fa; }
.export-workbench { width: min(1320px, 100%); margin: 0 auto; }
.export-heading { text-align: center; margin-bottom: 38px; }.eyebrow { margin: 0 0 8px; color: #98a2b3; font-size: 12px; font-weight: 750; }.export-heading h1 { margin: 0; font-size: 44px; line-height: 1.15; font-weight: 820; color: #101828; }.export-heading > p:last-child { margin: 12px 0 0; color: #667085; font-size: 17px; }
.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }.stat-tile { min-height: 132px; display: grid; place-content: center; gap: 10px; text-align: center; background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; }.stat-tile strong { font-size: 34px; line-height: 1; }.stat-tile span { color: #98a2b3; font-size: 14px; }
.green { color: #12b76a; }.blue { color: #3b82f6; }.purple { color: #8b5cf6; }.orange { color: #f79009; }
.export-grid { display: grid; grid-template-columns: 410px minmax(0, 1fr); gap: 28px; align-items: start; }.options-panel, .preview-panel, .summary-panel { background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; box-shadow: 0 12px 30px rgba(16,24,40,.05); }.options-panel { padding: 24px; position: sticky; top: 88px; }.panel-title { display: flex; align-items: center; gap: 9px; margin-bottom: 20px; color: #475467; }.panel-title h2 { margin: 0; font-size: 16px; color: #344054; }.preview-title { justify-content: space-between; }.preview-title > div { display: flex; align-items: center; gap: 9px; }
.export-option { width: 100%; min-height: 78px; display: flex; align-items: center; gap: 14px; padding: 12px 14px; margin-bottom: 10px; border: 1px solid #e4e7ec; border-radius: 8px; background: #fff; text-align: left; cursor: pointer; }.export-option:hover { border-color: #98a2b3; }.export-option.selected { border: 2px solid #111827; padding: 11px 13px; }.option-icon { width: 42px; height: 42px; flex: 0 0 42px; display: grid; place-items: center; border-radius: 8px; font-size: 20px; }.blue-soft { color: #3b82f6; background: #eff6ff; }.red-soft { color: #ef4444; background: #fef2f2; }.yellow-soft { color: #f59e0b; background: #fffbeb; }.purple-soft { color: #8b5cf6; background: #f5f3ff; }.option-copy { flex: 1; min-width: 0; }.option-copy strong, .option-copy small { display: block; }.option-copy strong { color: #101828; font-size: 15px; }.option-copy small { margin-top: 4px; color: #98a2b3; font-size: 12px; }.selected-icon { color: #111827; font-size: 18px; }
.export-settings { margin: 22px 0; padding: 16px; background: #f9fafb; border-radius: 8px; }.export-settings label > span { display: block; margin-bottom: 7px; color: #475467; font-size: 13px; }.switch-row { display: flex; align-items: center; justify-content: space-between; margin-top: 15px; }.switch-row > span { margin: 0 !important; }.export-button { width: 100%; height: 44px; }
.preview-column { display: grid; gap: 24px; }.preview-panel { padding: 24px; }.ready-chip { padding: 4px 9px; border-radius: 6px; color: #027a48; background: #ecfdf3; font-size: 12px; font-weight: 650; }.document-preview { height: 520px; overflow-y: auto; padding: 18px; background: #f9fafb; border-radius: 8px; }.paper-page { min-height: 620px; padding: 34px 42px; background: #fff; border: 1px solid #e4e7ec; box-shadow: 0 1px 3px rgba(16,24,40,.05); color: #475467; }.paper-page h3 { margin: 0; text-align: center; color: #101828; font-size: 20px; }.paper-school { margin: 8px 0 22px; text-align: center; color: #98a2b3; }.paper-divider { height: 1px; background: #e4e7ec; margin-bottom: 18px; }.paper-page h4 { margin: 18px 0 8px; color: #101828; font-size: 16px; }.paper-page p { margin: 0; font-size: 14px; line-height: 1.9; }.correction-note { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding: 9px 12px; color: #039855; background: #ecfdf3; border-radius: 7px; font-size: 13px; }
.summary-panel { padding: 24px; }.summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }.summary-grid > div { min-height: 92px; display: grid; place-content: center; gap: 7px; text-align: center; background: #f9fafb; border-radius: 8px; }.summary-grid strong { font-size: 25px; }.summary-grid span { color: #98a2b3; font-size: 12px; }.bottom-actions { display: flex; justify-content: center; gap: 10px; margin-top: 28px; }
@media (max-width: 980px) { .export-grid { grid-template-columns: 1fr; }.options-panel { position: static; }.stats-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .export-view { padding: 32px 16px 56px; }.export-heading h1 { font-size: 34px; }.export-heading > p:last-child { font-size: 14px; }.stats-grid { gap: 10px; }.stat-tile { min-height: 100px; }.export-grid { gap: 16px; }.options-panel, .preview-panel, .summary-panel { padding: 16px; }.document-preview { height: 440px; padding: 10px; }.paper-page { padding: 24px 20px; }.summary-grid { grid-template-columns: repeat(2, 1fr); } }
</style>
