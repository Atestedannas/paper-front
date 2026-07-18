<template>
  <div class="upload-view-container">
    <!-- 前景内容 -->
    <div class="content-layer">
      <!-- 探索模式：搜索和高校列表 -->
      <transition name="fade-slide" mode="out-in">
        <div v-if="viewMode === 'explore'" class="explore-mode" key="explore">
          <div class="explore-header">
            <h1 class="explore-title">探索你的高校论文标准</h1>
            <p class="explore-subtitle">搜索你的学校，获取精准的格式检查服务</p>
            
            <!-- 搜索栏 -->
            <div class="search-container">
              <el-input
                v-model="searchQuery"
                placeholder="输入高校名称搜索..."
                class="glass-search-input"
                prefix-icon="Search"
                clearable
                @input="handleSearch"
              >
                <template #append>
                  <el-button @click="handleSearch">搜索</el-button>
                </template>
              </el-input>
              
              <div class="quick-actions">
                <el-button link type="primary" @click="selectCustomMode" class="skip-btn">
                  找不到学校？直接进入自定义上传 <el-icon><ArrowRight /></el-icon>
                </el-button>
              </div>
            </div>
          </div>

          <!-- 热门高校卡片网格 -->
          <div class="university-grid">
            <div 
              v-for="uni in filteredUniversities" 
              :key="uni.id" 
              class="uni-card"
              @click="selectUniversity(uni)"
            >
              <div class="card-image" :style="uni.color ? { background: uni.color } : undefined">
                {{ (uni.abbr || uni.name || '').slice(0, 2) }}
              </div>
              <div class="card-content">
                <h3 class="uni-name">{{ uni.name }}</h3>
                <div class="uni-tags">
                  <span v-for="tag in uni.tags" :key="tag" class="tag" :class="tag.type">{{ tag.text }}</span>
                </div>
                <p class="uni-desc">{{ uni.description }}</p>
              </div>
            </div>
          </div>

          <div class="mode-options">
            <h2 class="section-subtitle">其它模式</h2>
            <div class="mode-options-grid">
              <div class="uni-card custom-card" @click="selectCustomMode">
                <div class="card-image custom-bg">
                  <el-icon><EditPen /></el-icon>
                </div>
                <div class="card-content">
                  <h3 class="uni-name">自定义模式</h3>
                  <div class="uni-tags">
                    <span class="tag warning">手动配置</span>
                    <span class="tag info">灵活通用</span>
                  </div>
                  <p class="uni-desc">未找到你的学校？点击此处手动配置格式要求。</p>
                </div>
              </div>

              <div class="uni-card import-card" @click="triggerTemplateUpload" :class="{ 'uploading': uploadingTemplate }">
                <div class="card-image import-bg">
                  <el-icon v-if="!uploadingTemplate"><Download /></el-icon>
                  <el-icon v-else class="rotating"><Loading /></el-icon>
                </div>
                <div class="card-content">
                  <h3 class="uni-name">导入模板</h3>
                  <div class="uni-tags">
                    <span class="tag success">Word模板</span>
                    <span class="tag primary">标准参考</span>
                  </div>
                  <p class="uni-desc">上传学校模板文档，系统自动分析格式规范。</p>
                  <div v-if="uploadingTemplate" class="upload-progress-info">
                    <el-progress 
                      :percentage="templateUploadProgress" 
                      :stroke-width="4"
                      :show-text="true" 
                      :format="() => `${templateUploadProgress}%`"
                    />
                    <p class="progress-text">正在上传并解析模板...</p>
                  </div>
                </div>
                <input 
                  type="file" 
                  ref="templateFileInput" 
                  style="display: none" 
                  accept=".docx,.doc"
                  @change="handleTemplateFileSelect"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 上传模式：PaperUpload 组件 -->
        <div v-else class="upload-mode" key="upload">
          <div class="upload-mode-header">
            <el-button class="back-btn glass-btn" @click="backToExplore">
              <el-icon><ArrowLeft /></el-icon> 返回探索
            </el-button>
            <div class="selected-uni-info" v-if="selectedUniversity">
              <!-- <span class="uni-badge">{{ selectedUniversity.abbr }}</span> -->

              <span class="uni-badge"></span>
              <h2>{{ selectedUniversity.name }}</h2>
            </div>
            <div class="selected-uni-info" v-else>
              <span class="uni-badge custom-badge"><el-icon><EditPen /></el-icon></span>
              <h2>{{ importedTemplateFile ? '导入模板模式' : '自定义模式' }}</h2>
            </div>
          </div>

          <!-- 嵌入 PaperUpload 组件，通过 props 传递配置 -->
          <div class="paper-upload-wrapper glass-panel">
            <PaperUpload 
              ref="paperUploadRef"
              :initial-template="selectedUniversity ? (selectedUniversity.id || 'custom') : 'custom'" 
              :is-custom="!selectedUniversity"
              :imported-template-file="importedTemplateFile"
              :template-id="selectedUniversity ? selectedUniversity.id : null"
              @template-uploaded="handleTemplateUploaded"
            />

          </div>
        </div>
      </transition>
    </div>

    <!-- 底部半透明栏（保留统计信息，移除快速筛选） -->
    <div class="bottom-bar glass-bar">
      <div class="stats-info">
        <span>已收录 <strong>120+</strong> 所高校标准</span>
      </div>
    </div>
  </div>

</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Search, EditPen, ArrowLeft, ArrowRight, Loading, Download } from '@element-plus/icons-vue'
import PaperUpload from '../components/PaperUpload.vue'
import { ElMessage } from 'element-plus'
import { listUniversities } from '../api/universities'
import { uploadTemplate } from '../api/paper'

// 调色盘：靛蓝学术系 — 统一在品牌色范围内变化，保持全站一致性
const CARD_PALETTES = [
  'linear-gradient(135deg,#4F46E5,#4338CA)',  // 靛蓝深
  'linear-gradient(135deg,#6366F1,#4F46E5)',  // 靛蓝亮
  'linear-gradient(135deg,#0EA5E9,#4F46E5)',  // 天蓝→靛蓝
  'linear-gradient(135deg,#818CF8,#6366F1)',  // 紫靛
  'linear-gradient(135deg,#0284C7,#0EA5E9)',  // 海蓝
  'linear-gradient(135deg,#10B981,#059669)',  // 翡翠绿
  'linear-gradient(135deg,#F59E0B,#D97706)',  // 琥珀
  'linear-gradient(135deg,#6366F1,#818CF8)',  // 靛蓝柔和
  'linear-gradient(135deg,#4F46E5,#0EA5E9)',  // 靛蓝→天蓝
  'linear-gradient(135deg,#0EA5E9,#06B6D4)',  // 天蓝→青
  'linear-gradient(135deg,#7C3AED,#4F46E5)',  // 紫罗兰→靛蓝
  'linear-gradient(135deg,#14B8A6,#0EA5E9)',  // 青绿→天蓝
]

// 根据字符串稳定散列，保证同一学校每次刷新颜色一致
const hashColor = (str) => {
  let h = 0
  for (let i = 0; i < (str || '').length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0
  }
  return CARD_PALETTES[h % CARD_PALETTES.length]
}

// 视图模式: 'explore' | 'upload'
const viewMode = ref('explore')
const searchQuery = ref('')
const selectedUniversity = ref(null)
const paperUploadRef = ref(null)
const importedTemplateFile = ref(null)
const templateFileInput = ref(null)

const universities = ref([])
const loadingUniversities = ref(false)
const uploadingTemplate = ref(false)
const templateUploadProgress = ref(0)

// 搜索过滤
const filteredUniversities = computed(() => {
  if (!searchQuery.value) return universities.value
  const q = searchQuery.value.toLowerCase()
  return universities.value.filter(u => (u.name || '').toLowerCase().includes(q) || (u.abbr || '').toLowerCase().includes(q))
})

// 交互处理
const handleSearch = () => {
  loadUniversities()
}

const selectUniversity = (uni) => {
  selectedUniversity.value = uni
  importedTemplateFile.value = null
  viewMode.value = 'upload'
}

const selectCustomMode = () => {
  selectedUniversity.value = null
  importedTemplateFile.value = null
  viewMode.value = 'upload'
}

const handleTemplateUploaded = (templateData) => {
  // 模板上传成功后的处理
  if (templateData && templateData.file) {
    importedTemplateFile.value = templateData.file
    ElMessage.success('模板文件已上传并解析成功')
  }
}

// 触发模板文件选择
const triggerTemplateUpload = () => {
  if (uploadingTemplate.value) {
    ElMessage.warning('模板正在上传中，请稍候...')
    return
  }
  templateFileInput.value?.click()
}

// 处理模板文件选择
const handleTemplateFileSelect = async (event) => {
  const file = event.target.files[0]
  if (!file) {
    // 清空input，允许重新选择同一文件
    if (templateFileInput.value) {
      templateFileInput.value.value = ''
    }
    return
  }

  // 验证文件类型
  const extension = file.name.split('.').pop().toLowerCase()
  if (extension !== 'docx' && extension !== 'doc') {
    ElMessage.error('请上传 Word 格式的模板文件 (.docx, .doc)')
    if (templateFileInput.value) {
      templateFileInput.value.value = ''
    }
    return
  }

  // 验证文件大小（50MB）
  const maxSize = 50 * 1024 * 1024
  if (file.size > maxSize) {
    ElMessage.error('模板文件大小不能超过 50MB')
    if (templateFileInput.value) {
      templateFileInput.value.value = ''
    }
    return
  }

  // 开始上传
  uploadingTemplate.value = true
  templateUploadProgress.value = 0

  try {
    const formData = new FormData()
    formData.append('file', file)

    // 调用上传模板接口
    const response = await uploadTemplate(formData, (progressEvent) => {
      if (progressEvent?.lengthComputable) {
        templateUploadProgress.value = Math.round((progressEvent.loaded * 100) / progressEvent.total)
      }
    })

    ElMessage.success('模板文件已上传并解析成功')

    // 上传成功后重新请求高校列表接口
    await loadUniversities()

    // 清空文件选择器
    if (templateFileInput.value) {
      templateFileInput.value.value = ''
    }

  } catch (error) {

    ElMessage.error('模板上传失败：' + (error.message || '网络错误'))
  } finally {
    uploadingTemplate.value = false
    templateUploadProgress.value = 0
    // 清空文件选择器，允许重新选择
    if (templateFileInput.value) {
      templateFileInput.value.value = ''
    }
  }
}


const backToExplore = () => {
  viewMode.value = 'explore'
  selectedUniversity.value = null
  importedTemplateFile.value = null
}

// 清理包含XML标签的文本
const cleanText = (text) => {
  if (!text) return text
  // 移除Word XML标签并解码HTML实体
  return text
    .replace(/<[^>]*>/g, '') // 移除所有XML/HTML标签
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}

const mapUniversity = (it) => {
  const name = cleanText(it.name)
  const id   = it.id || name || ''
  return {
    id,
    name,
    abbr: cleanText(it.abbr),
    color: it.color || hashColor(id),
    templateId: it.template_id || it.templateId || null,
    tags: it.tags || [],
    description: cleanText(it.description) || ''
  }
}

const loadUniversities = async () => {
  try {
    loadingUniversities.value = true
    const data = await listUniversities({ q: searchQuery.value || '', page: 1, page_size: 20 })
    const items = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : [])
    universities.value = items.map(mapUniversity)
  } catch (e) {
    ElMessage.error('高校列表加载失败')
  } finally {
    loadingUniversities.value = false
  }
}

onMounted(() => {
  loadUniversities()
})

</script>

<style scoped>
/* ============================================================
   Upload View — Redesigned 2024
   ============================================================ */

.upload-view-container {
  position: relative;
  overflow-x: hidden;
  font-family: var(--font-body);
  color: var(--text-base);
  background: transparent;
  min-height: 100vh;
}

/* ---- 内容层 ---- */
.content-layer {
  position: relative;
  z-index: 10;
  max-width: 1100px;
  margin: 0 auto;
  padding: 48px 24px 100px;
}

/* ============================================================
   探索模式 Header
   ============================================================ */
.explore-header {
  text-align: center;
  margin-bottom: 48px;
  padding: 40px 20px 36px;
  background: var(--bg-card);
  border-radius: var(--radius-xl);
  border: 1px solid var(--border-base);
  box-shadow: var(--shadow-md);
}

.explore-title {
  font-size: 2.25rem;
  font-weight: 800;
  margin: 0 0 10px;
  background: none;
  -webkit-text-fill-color: currentColor;
  color: var(--text-strong);
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.explore-subtitle {
  font-size: 1rem;
  color: var(--text-muted);
  margin: 0 0 32px;
  font-weight: 400;
}

.search-container {
  max-width: 580px;
  margin: 0 auto;
}

.glass-search-input :deep(.el-input__wrapper) {
  background: var(--bg-card) !important;
  border: 1.5px solid var(--border-base) !important;
  box-shadow: var(--shadow-sm) !important;
  border-radius: var(--radius-md) 0 0 var(--radius-md) !important;
  padding: 8px 16px !important;
  height: 52px;
  font-size: 1rem;
  transition: border-color var(--transition-fast);
}

.glass-search-input :deep(.el-input__wrapper:hover),
.glass-search-input :deep(.el-input__wrapper.is-focus) {
  border-color: var(--color-primary) !important;
  box-shadow: var(--shadow-md) !important;
}

.glass-search-input :deep(.el-input-group__append) {
  background: var(--primary-gradient) !important;
  color: #fff !important;
  border: none !important;
  border-radius: 0 var(--radius-md) var(--radius-md) 0 !important;
  font-weight: 600 !important;
  font-size: 1rem !important;
  padding: 0 24px !important;
  transition: opacity var(--transition-fast);
}

.glass-search-input :deep(.el-input-group__append:hover) {
  opacity: 0.88;
}

.quick-actions {
  margin-top: 14px;
  text-align: center;
}

.skip-btn {
  font-size: 0.95rem !important;
  color: var(--color-primary) !important;
  font-weight: 500 !important;
}

.skip-btn:hover {
  color: var(--color-primary-hover) !important;
}

/* ============================================================
   高校卡片网格
   ============================================================ */
.university-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
  padding: 4px 0 20px;
}

/* ---- 卡片 ---- */
.uni-card {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 0;
  cursor: pointer;
  transition: transform var(--transition-normal), box-shadow var(--transition-normal), border-color var(--transition-normal);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  box-shadow: var(--shadow-xs);
  border: 1px solid var(--border-base);
}

.uni-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--primary-gradient);
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
}

.uni-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-primary);
}

.card-image {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 20px 18px 0;
  color: #fff;
  font-weight: 800;
  font-size: 1rem;
  background: var(--primary-gradient);
  flex-shrink: 0;
  letter-spacing: -0.02em;
  box-shadow: var(--shadow-sm);
}

.card-content {
  width: 100%;
  padding: 14px 20px 20px;
}

.uni-name {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0 0 10px;
  color: var(--text-strong);
  letter-spacing: -0.01em;
}

.uni-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.tag {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: var(--radius-sm);
  background: var(--bg-muted);
  color: var(--text-muted);
  letter-spacing: 0.01em;
}

.tag.primary { background: var(--color-primary-soft); color: var(--color-primary); }
.tag.success { background: var(--success-soft); color: #047857; }
.tag.danger  { background: var(--danger-soft);  color: #B91C1C; }
.tag.warning { background: var(--warning-soft); color: #B45309; }
.tag.info    { background: var(--info-soft);    color: #0369A1; }

.uni-desc {
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
}

/* ============================================================
   其它模式区域
   ============================================================ */
.mode-options {
  margin-top: 8px;
}

.section-subtitle {
  text-align: center;
  font-weight: 600;
  color: var(--text-faint);
  margin-bottom: 16px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 0.8rem;
}

.mode-options-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}

/* 自定义模式卡片 */
.custom-card {
  background: var(--bg-card);
}

.custom-card::before {
  background: linear-gradient(90deg, var(--warning-color), var(--danger-color));
}

.custom-card .card-image {
  background: linear-gradient(135deg, var(--warning-color), var(--danger-color));
}

.custom-card:hover {
  box-shadow: var(--shadow-lg);
  border-color: var(--warning-color);
}

/* 导入模板卡片 */
.import-card {
  background: var(--bg-card);
}

.import-card::before {
  background: linear-gradient(90deg, var(--success-color), #059669);
}

.import-card .card-image {
  background: linear-gradient(135deg, var(--success-color), #059669);
}

.import-card:hover {
  box-shadow: var(--shadow-lg);
  border-color: var(--success-color);
}

.import-card.uploading {
  pointer-events: none;
  opacity: 0.75;
}

.import-bg {
  background: linear-gradient(135deg, var(--success-color), #059669);
}

.custom-bg {
  background: linear-gradient(135deg, var(--warning-color), var(--danger-color));
}

.upload-progress-info {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed var(--border-base);
}

.progress-text {
  margin-top: 6px;
  font-size: 0.8rem;
  color: var(--text-faint);
  text-align: center;
}

.rotating {
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

/* ============================================================
   上传模式
   ============================================================ */
.upload-mode-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.back-btn {
  font-weight: 600;
  font-size: 0.9rem;
  padding: 8px 16px;
  height: auto;
}

.glass-btn {
  background: var(--bg-card);
  border: 1.5px solid var(--border-base);
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
  color: var(--text-muted);
  box-shadow: var(--shadow-xs);
}

.glass-btn:hover {
  background: var(--color-primary-soft);
  border-color: var(--color-primary);
  color: var(--color-primary);
  transform: translateX(-3px);
}

.selected-uni-info {
  display: flex;
  align-items: center;
  gap: 14px;
}

.uni-badge {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
  font-size: 0.95rem;
  box-shadow: var(--shadow-sm);
  background: var(--primary-gradient);
}

.custom-badge {
  background: linear-gradient(135deg, var(--warning-color), var(--danger-color));
}

.selected-uni-info h2 {
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-strong);
  letter-spacing: -0.02em;
}

.paper-upload-wrapper {
  margin-top: 20px;
}

.glass-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-base);
  border-radius: var(--radius-xl);
  padding: 36px;
  box-shadow: var(--shadow-md);
}

/* ============================================================
   底部状态栏
   ============================================================ */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 52px;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 40px;
}

.glass-bar {
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(20px);
  border-top: 1px solid var(--border-base);
  box-shadow: 0 -2px 12px rgba(15, 23, 42, 0.04);
}

.stats-info {
  color: var(--text-faint);
  font-weight: 500;
  font-size: 0.875rem;
}

.stats-info strong {
  color: var(--color-primary);
  font-weight: 700;
}

/* ============================================================
   动画
   ============================================================ */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(16px);
}

/* ============================================================
   PaperUpload 组件覆盖
   ============================================================ */
:deep(.paper-upload-container) {
  padding: 0 !important;
  max-width: none !important;
}

:deep(.upload-area) {
  background-color: var(--bg-subtle) !important;
  border-color: var(--border-strong) !important;
}

:deep(.format-standard-section),
:deep(.paper-requirements),
:deep(.standard-config-box) {
  background-color: var(--bg-subtle) !important;
  border-color: var(--border-base) !important;
}
</style>
