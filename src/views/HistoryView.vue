<template>
  <div class="history-view">
    <div class="workbench">
      <header class="page-heading">
        <div>
          <p class="eyebrow">DOCUMENT WORKSPACE</p>
          <h1>论文历史</h1>
          <p class="subtitle">查看已上传论文、处理状态与导出记录</p>
        </div>
        <el-button class="primary-action" type="primary" :icon="UploadFilled" @click="router.push('/upload')">上传新论文</el-button>
      </header>

      <section class="stats-grid" aria-label="历史统计">
        <article class="stat-tile"><strong class="green">{{ papers.length }}</strong><span>论文总数</span></article>
        <article class="stat-tile"><strong class="blue">{{ completedCount }}</strong><span>已完成</span></article>
        <article class="stat-tile"><strong class="purple">{{ processingCount }}</strong><span>处理中</span></article>
        <article class="stat-tile"><strong class="orange">{{ orders.length }}</strong><span>订单记录</span></article>
      </section>

      <section class="history-panel">
        <div class="panel-header">
          <el-segmented v-model="activeTab" :options="segmentedOptions" />
          <el-input v-model="activeQuery" :prefix-icon="Search" clearable :placeholder="activeTab === 'papers' ? '搜索论文标题' : '搜索订单编号'" />
        </div>

        <div v-if="activeTab === 'papers'">
          <el-skeleton v-if="loading" :rows="4" animated />
          <div v-else-if="filteredPapers.length" class="record-list">
            <article v-for="paper in filteredPapers" :key="paper.id" class="record-row">
              <div class="record-icon blue-soft"><el-icon><Document /></el-icon></div>
              <div class="record-main">
                <div class="record-title-line">
                  <h2>{{ paper.title || paper.file_name || '未命名论文' }}</h2>
                  <span class="status-chip" :class="statusClass(paper.status)">{{ statusText(paper.status) }}</span>
                </div>
                <div class="record-meta">
                  <span>{{ fileType(paper) }}</span><span>{{ formatDate(paper.created_at || paper.upload_time) }}</span><span>{{ issueCount(paper) }} 个格式问题</span>
                </div>
              </div>
              <div class="record-actions">
                <el-tooltip content="下载原文件"><el-button circle :icon="Download" @click="downloadOriginal(paper.id)" /></el-tooltip>
                <el-button :icon="View" @click="viewResult(paper.id)">查看</el-button>
                <el-tooltip content="删除记录"><el-button circle class="danger-button" :icon="Delete" @click="deletePaperHandler(paper)" /></el-tooltip>
              </div>
            </article>
          </div>
          <div v-else class="empty-state">
            <el-icon><Document /></el-icon><h2>还没有论文历史</h2><p>上传论文后，处理记录会自动出现在这里。</p>
            <el-button type="primary" :icon="UploadFilled" @click="router.push('/upload')">上传第一篇论文</el-button>
          </div>
        </div>

        <div v-else>
          <el-skeleton v-if="ordersLoading" :rows="4" animated />
          <div v-else-if="filteredOrders.length" class="record-list">
            <article v-for="order in filteredOrders" :key="order.id" class="record-row">
              <div class="record-icon orange-soft"><el-icon><Tickets /></el-icon></div>
              <div class="record-main">
                <div class="record-title-line"><h2>订单 {{ order.order_no || order.orderId || order.id }}</h2><span class="status-chip" :class="orderStatusClass(order.payment_status || order.status)">{{ orderStatusText(order.payment_status || order.status) }}</span></div>
                <div class="record-meta"><span>¥ {{ order.total_amount || order.amount || 0 }}</span><span>{{ formatDate(order.created_at || order.createdAt) }}</span></div>
              </div>
              <div class="record-actions">
                <el-button v-if="(order.payment_status || order.status) === 'paid'" type="primary" @click="router.push('/upload')">继续上传</el-button>
                <el-button v-else :disabled="(order.payment_status || order.status) !== 'pending'" @click="cancelOrder(order.id)">取消订单</el-button>
              </div>
            </article>
          </div>
          <div v-else class="empty-state"><el-icon><Tickets /></el-icon><h2>暂无订单记录</h2><p>购买服务后的订单会显示在这里。</p></div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Delete, Document, Download, Search, Tickets, UploadFilled, View } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { deletePaper as deletePaperApi, getPaperFile, getPapers } from '../api/paper'
import { cancelOrder as cancelOrderApi, getOrders as getOrdersApi } from '../api/order'

const router = useRouter()
const route = useRoute()
const activeTab = ref('papers')
const segmentedOptions = [{ label: '论文记录', value: 'papers' }, { label: '订单记录', value: 'orders' }]
const papers = ref([])
const orders = ref([])
const loading = ref(false)
const ordersLoading = ref(false)
const paperQuery = ref('')
const orderQuery = ref('')
const activeQuery = computed({ get: () => activeTab.value === 'papers' ? paperQuery.value : orderQuery.value, set: value => activeTab.value === 'papers' ? paperQuery.value = value : orderQuery.value = value })
const completedCount = computed(() => papers.value.filter(p => ['checked', 'corrected', 'verified_pass'].includes(p.status)).length)
const processingCount = computed(() => papers.value.filter(p => ['uploaded', 'processing', 'checking'].includes(p.status)).length)

const filteredPapers = computed(() => {
  const query = paperQuery.value.trim().toLowerCase()
  return query ? papers.value.filter(p => (p.title || p.file_name || '').toLowerCase().includes(query)) : papers.value
})
const filteredOrders = computed(() => {
  const query = orderQuery.value.trim().toLowerCase()
  return query ? orders.value.filter(o => String(o.order_no || o.orderId || o.id).toLowerCase().includes(query)) : orders.value
})

const loadPapers = async () => {
  loading.value = true
  try { papers.value = await getPapers() } catch (error) { ElMessage.error(`加载论文历史失败：${error.message}`) } finally { loading.value = false }
}
const loadOrders = async () => {
  ordersLoading.value = true
  try { const response = await getOrdersApi(); orders.value = Array.isArray(response) ? response : (response?.orders || []) } catch (error) { ElMessage.error(`加载订单失败：${error.message}`) } finally { ordersLoading.value = false }
}
const viewResult = (paperId) => router.push({ name: 'format-check', params: { paperId } })
const fileType = (paper) => String(paper.file_type || paper.fileType || paper.file_name?.split('.').pop() || 'DOCX').toUpperCase()
const issueCount = (paper) => paper.check_results?.[0]?.total_issues ?? paper.checkResult?.totalIssues ?? 0
const formatDate = (value) => value ? new Date(value).toLocaleString('zh-CN', { dateStyle: 'medium', timeStyle: 'short' }) : '刚刚'
const statusText = (status) => ({ uploaded: '已上传', processing: '处理中', checking: '检查中', checked: '已检查', corrected: '已修正', verified_pass: '已完成', failed: '失败' }[status] || '已上传')
const statusClass = (status) => ['checked', 'corrected', 'verified_pass'].includes(status) ? 'success' : status === 'failed' ? 'danger' : 'info'
const orderStatusText = (status) => ({ paid: '已支付', pending: '待支付', waiting: '待支付', cancelled: '已取消', failed: '支付失败', refunded: '已退款' }[status] || '未知')
const orderStatusClass = (status) => status === 'paid' ? 'success' : ['failed', 'cancelled'].includes(status) ? 'danger' : 'warning'

const downloadOriginal = async (paperId) => {
  try {
    const response = await getPaperFile(paperId)
    const blob = response?.data instanceof Blob ? response.data : response
    const url = URL.createObjectURL(blob)
    const link = Object.assign(document.createElement('a'), { href: url, download: `paper_${paperId}.docx` })
    link.click(); URL.revokeObjectURL(url)
  } catch (error) { ElMessage.error(`下载失败：${error.message}`) }
}
const deletePaperHandler = async (paper) => {
  try {
    await ElMessageBox.confirm(`确定删除“${paper.title || paper.file_name || '该论文'}”吗？`, '删除论文', { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' })
    await deletePaperApi(paper.id); papers.value = papers.value.filter(item => item.id !== paper.id); ElMessage.success('论文已删除')
  } catch (error) { if (error !== 'cancel' && error !== 'close') ElMessage.error(`删除失败：${error.message}`) }
}
const cancelOrder = async (orderId) => { try { await cancelOrderApi(orderId); await loadOrders(); ElMessage.success('订单已取消') } catch (error) { ElMessage.error(`取消失败：${error.message}`) } }

onMounted(() => {
  if (import.meta.env.DEV && route.query.ui_preview === '1') {
    papers.value = [
      { id: 'preview-1', title: '基于深度学习的图像分类研究', file_type: 'docx', status: 'corrected', created_at: '2026-07-13T09:30:00', check_results: [{ total_issues: 25 }] },
      { id: 'preview-2', title: '社区二型糖尿病患者疾病知识认知现状', file_type: 'docx', status: 'processing', created_at: '2026-07-12T16:20:00', check_results: [{ total_issues: 12 }] },
      { id: 'preview-3', title: '数字化转型背景下企业创新能力研究', file_type: 'docx', status: 'checked', created_at: '2026-07-10T11:05:00', check_results: [{ total_issues: 8 }] }
    ]
    orders.value = [{ id: 'order-1', order_no: 'PF20260713001', payment_status: 'paid', total_amount: 19.9, created_at: '2026-07-13T09:20:00' }]
    return
  }
  loadPapers(); loadOrders()
})
</script>

<style scoped>
.history-view { min-height: calc(100vh - 64px); background: #f5f7fa; padding: 54px 24px 80px; }
.workbench { width: min(1320px, 100%); margin: 0 auto; }
.page-heading { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; margin-bottom: 32px; }
.eyebrow { margin: 0 0 8px; color: #98a2b3; font-size: 12px; font-weight: 750; }
.page-heading h1 { margin: 0; color: #101828; font-size: 42px; line-height: 1.15; font-weight: 800; }
.subtitle { margin: 10px 0 0; color: #667085; font-size: 16px; }
.primary-action { height: 44px; padding: 0 18px; }
.stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
.stat-tile { min-height: 126px; display: grid; place-content: center; gap: 8px; text-align: center; background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; box-shadow: 0 1px 2px rgba(16,24,40,.03); }
.stat-tile strong { font-size: 34px; line-height: 1; }.stat-tile span { color: #98a2b3; font-size: 14px; }
.green { color: #12b76a; }.blue { color: #3b82f6; }.purple { color: #8b5cf6; }.orange { color: #f79009; }
.history-panel { background: #fff; border: 1px solid #e4e7ec; border-radius: 8px; padding: 24px; box-shadow: 0 10px 28px rgba(16,24,40,.05); }
.panel-header { display: flex; justify-content: space-between; gap: 16px; align-items: center; padding-bottom: 20px; border-bottom: 1px solid #eaecf0; }
.panel-header :deep(.el-input) { width: 300px; }.panel-header :deep(.el-segmented) { --el-segmented-bg-color: #f2f4f7; }.panel-header :deep(.el-segmented__item) { min-width: 90px; color: #475467; }.panel-header :deep(.el-segmented__item.is-selected) { color: #fff; }
.record-list { display: flex; flex-direction: column; }
.record-row { min-height: 104px; display: flex; align-items: center; gap: 16px; padding: 18px 4px; border-bottom: 1px solid #eaecf0; }
.record-row:last-child { border-bottom: 0; }
.record-icon { width: 46px; height: 46px; flex: 0 0 46px; display: grid; place-items: center; border-radius: 8px; font-size: 22px; }.blue-soft { background: #eff6ff; color: #3b82f6; }.orange-soft { background: #fffaeb; color: #f79009; }
.record-main { flex: 1; min-width: 0; }.record-title-line { display: flex; align-items: center; gap: 10px; }.record-title-line h2 { margin: 0; font-size: 16px; line-height: 1.4; color: #101828; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.record-meta { display: flex; gap: 18px; margin-top: 8px; color: #98a2b3; font-size: 13px; }.record-meta span + span::before { content: '·'; margin-right: 18px; }
.status-chip { flex: 0 0 auto; padding: 3px 8px; border-radius: 6px; font-size: 12px; font-weight: 650; }.status-chip.success { color: #027a48; background: #ecfdf3; }.status-chip.info { color: #175cd3; background: #eff8ff; }.status-chip.warning { color: #b54708; background: #fffaeb; }.status-chip.danger { color: #b42318; background: #fef3f2; }
.record-actions { display: flex; align-items: center; gap: 8px; }.danger-button { color: #d92d20; }
.empty-state { min-height: 360px; display: grid; place-items: center; align-content: center; text-align: center; color: #98a2b3; }.empty-state > .el-icon { font-size: 42px; }.empty-state h2 { margin: 14px 0 6px; font-size: 18px; color: #344054; }.empty-state p { margin: 0 0 18px; color: #98a2b3; }
@media (max-width: 900px) { .stats-grid { grid-template-columns: repeat(2, 1fr); }.record-meta { flex-wrap: wrap; gap: 6px 14px; }.record-meta span + span::before { display: none; }.record-actions { flex-wrap: wrap; justify-content: flex-end; } }
@media (max-width: 640px) { .history-view { padding: 32px 16px 56px; }.page-heading { align-items: stretch; flex-direction: column; }.page-heading h1 { font-size: 32px; }.primary-action { width: 100%; }.stats-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }.stat-tile { min-height: 100px; }.history-panel { padding: 16px; }.panel-header { align-items: stretch; flex-direction: column; }.panel-header :deep(.el-input) { width: 100%; }.record-row { align-items: flex-start; flex-wrap: wrap; }.record-main { width: calc(100% - 62px); }.record-actions { width: 100%; justify-content: flex-end; }.record-title-line { align-items: flex-start; }.record-title-line h2 { white-space: normal; } }
</style>
