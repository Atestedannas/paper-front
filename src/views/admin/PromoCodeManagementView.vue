<template>
  <div class="promo-page">
    <header class="page-header">
      <div>
        <h1>推广卡密</h1>
        <p>生成限次体验权益，查看领取情况并控制活动状态</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="createVisible = true">生成卡密</el-button>
    </header>

    <section class="toolbar">
      <el-input v-model="query" placeholder="搜索活动名称或卡密尾号" clearable @keyup.enter="load" />
      <el-button :icon="Search" @click="load">搜索</el-button>
    </section>

    <section class="table-panel">
      <el-table v-loading="loading" :data="items" row-key="id">
        <el-table-column prop="campaign_name" label="活动" min-width="160" />
        <el-table-column prop="code_mask" label="卡密" min-width="150" />
        <el-table-column label="权益" min-width="130">
          <template #default="{ row }">{{ serviceLabel(row.service_type) }}</template>
        </el-table-column>
        <el-table-column label="使用次数" width="120">
          <template #default="{ row }">{{ row.used_count }} / {{ row.max_uses }}</template>
        </el-table-column>
        <el-table-column label="到期时间" min-width="170">
          <template #default="{ row }">{{ formatDate(row.expires_at) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-switch :model-value="row.is_active" @change="value => toggle(row, value)" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="showGrants(row)">记录</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next"
        @current-change="load"
      />
    </section>

    <el-dialog v-model="createVisible" title="生成推广卡密" width="520px">
      <el-form label-position="top">
        <el-form-item label="活动名称"><el-input v-model="form.campaign_name" maxlength="100" /></el-form-item>
        <div class="form-grid">
          <el-form-item label="生成数量"><el-input-number v-model="form.quantity" :min="1" :max="500" /></el-form-item>
          <el-form-item label="每个卡密总次数"><el-input-number v-model="form.max_uses" :min="1" /></el-form-item>
          <el-form-item label="单用户最多次数"><el-input-number v-model="form.per_user_limit" :min="1" /></el-form-item>
          <el-form-item label="体验权益">
            <el-input model-value="一篇论文检查并修改" disabled />
          </el-form-item>
        </div>
        <el-form-item label="过期时间">
          <el-date-picker v-model="form.expires_at" type="datetime" placeholder="不填写则长期有效" style="width:100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="creating" @click="createCodes">生成</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="resultVisible" title="卡密已生成" width="600px">
      <el-alert title="明文仅本次展示，请立即复制或导出" type="warning" :closable="false" />
      <el-input :model-value="generatedCodes.join('\n')" type="textarea" :rows="10" readonly />
      <template #footer>
        <el-button :icon="CopyDocument" @click="copyCodes">复制全部</el-button>
        <el-button type="primary" :icon="Download" @click="downloadCodes">导出 CSV</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="grantsVisible" title="兑换记录" width="760px">
      <el-table v-loading="grantsLoading" :data="grants">
        <el-table-column label="用户" min-width="180">
          <template #default="{ row }">{{ row.user?.email || row.user?.username || row.user_id }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" />
        <el-table-column label="领取时间" min-width="170"><template #default="{ row }">{{ formatDate(row.created_at) }}</template></el-table-column>
        <el-table-column label="使用时间" min-width="170"><template #default="{ row }">{{ formatDate(row.consumed_at) }}</template></el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { CopyDocument, Download, Plus, Search } from '@element-plus/icons-vue'
import { generatePromoCodes, getPromoCodeGrants, getPromoCodes, setPromoCodeActive } from '../../api/promo-code'

const items = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const query = ref('')
const loading = ref(false)
const creating = ref(false)
const createVisible = ref(false)
const resultVisible = ref(false)
const generatedCodes = ref([])
const grantsVisible = ref(false)
const grantsLoading = ref(false)
const grants = ref([])
const form = reactive({ campaign_name: '', quantity: 1, max_uses: 1, per_user_limit: 1, service_type: 'check_and_fix', expires_at: null })

const load = async () => {
  loading.value = true
  try {
    const data = await getPromoCodes({ q: query.value, page: page.value, page_size: pageSize.value })
    items.value = data?.items || []
    total.value = Number(data?.total || 0)
  } finally { loading.value = false }
}

const createCodes = async () => {
  if (!form.campaign_name.trim()) return ElMessage.warning('请输入活动名称')
  creating.value = true
  try {
    const data = await generatePromoCodes({ ...form, expires_at: form.expires_at?.toISOString() || null })
    generatedCodes.value = data?.codes || []
    createVisible.value = false
    resultVisible.value = true
    await load()
  } finally { creating.value = false }
}

const toggle = async (row, value) => {
  await setPromoCodeActive(row.id, value)
  row.is_active = value
  ElMessage.success(value ? '卡密已启用' : '卡密已停用')
}

const showGrants = async (row) => {
  grantsVisible.value = true
  grantsLoading.value = true
  try { grants.value = (await getPromoCodeGrants(row.id))?.items || [] }
  finally { grantsLoading.value = false }
}

const copyCodes = async () => {
  await navigator.clipboard.writeText(generatedCodes.value.join('\n'))
  ElMessage.success('已复制全部卡密')
}

const downloadCodes = () => {
  const rows = ['code', ...generatedCodes.value].join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff' + rows], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `推广卡密_${Date.now()}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

const serviceLabel = value => value === 'check_and_fix' ? '检查并修改' : value
const formatDate = value => value ? new Date(value).toLocaleString('zh-CN', { hour12: false }) : '长期有效'
load()
</script>

<style scoped>
.promo-page { max-width: 1280px; margin: 0 auto; padding: 24px; color: #0f172a; }
.page-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 22px; }
.page-header h1 { margin: 0; font-size: 26px; letter-spacing: 0; }
.page-header p { margin: 6px 0 0; color: #64748b; }
.toolbar { display: flex; gap: 10px; margin-bottom: 14px; max-width: 520px; }
.table-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; }
.el-pagination { justify-content: flex-end; margin-top: 16px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }
:deep(.el-input-number), :deep(.el-select) { width: 100%; }
@media (max-width: 720px) {
  .promo-page { padding: 16px; }
  .page-header { align-items: flex-start; }
  .form-grid { grid-template-columns: 1fr; }
}
</style>
