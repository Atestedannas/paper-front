<template>
  <div class="home submit-home">
    <section class="hero-shell">
      <div class="hero-copy">
        <p class="eyebrow">专业 · 规范 · 智能</p>
        <h1>提交前，把格式问题全部处理掉</h1>
        <p class="hero-desc">
          上传 DOCX/PDF，选择院校规范，系统自动检查页边距、标题层级、引用与页眉页脚，并生成可导出的修正版和检查报告。
        </p>
        <div class="hero-actions">
          <el-button class="primary-action" size="large" @click="go('/upload')">
            <el-icon><Upload /></el-icon>
            上传论文
          </el-button>
          <el-button class="secondary-action" size="large" @click="go('/history')">
            <el-icon><Clock /></el-icon>
            查看历史
          </el-button>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-head">
          <span>检查摘要</span>
          <small>示例报告</small>
        </div>
        <div class="summary-grid">
          <div v-for="item in summary" :key="item.label" class="summary-item">
            <strong>{{ item.value }}</strong>
            <span>{{ item.label }}</span>
          </div>
        </div>
        <button class="text-link" type="button" @click="go('/demo/export')">
          预览导出效果
          <el-icon><ArrowRight /></el-icon>
        </button>
      </div>
    </section>

    <section class="workflow-strip" aria-label="格式检查流程">
      <div v-for="(step, index) in steps" :key="step.title" class="workflow-step">
        <span class="step-index">{{ index + 1 }}</span>
        <el-icon><component :is="step.icon" /></el-icon>
        <div>
          <strong>{{ step.title }}</strong>
          <p>{{ step.desc }}</p>
        </div>
      </div>
    </section>

    <section class="workspace-grid">
      <div class="work-panel upload-panel">
        <div class="panel-head">
          <span>开始检查</span>
          <small>支持 DOCX / PDF</small>
        </div>
        <button class="dropzone" type="button" @click="go('/upload')">
          <el-icon><UploadFilled /></el-icon>
          <strong>上传论文并选择规范</strong>
          <span>进入上传页后，可选择院校模板或导入 Word 模板。</span>
        </button>
        <div class="school-row">
          <span>常用规范</span>
          <div>
            <button type="button" @click="go('/upload')">清华大学 2023</button>
            <button type="button" @click="go('/upload')">北京大学 2022</button>
            <button type="button" @click="go('/upload')">自定义模板</button>
          </div>
        </div>
      </div>

      <div class="work-panel report-panel">
        <div class="panel-head">
          <span>报告预览</span>
          <small>最近一次检查</small>
        </div>
        <div class="report-list">
          <div v-for="issue in issues" :key="issue.name" class="issue-row">
            <span :class="['issue-dot', issue.type]" />
            <div>
              <strong>{{ issue.name }}</strong>
              <p>{{ issue.desc }}</p>
            </div>
            <em>{{ issue.count }} 项</em>
          </div>
        </div>
        <div class="report-actions">
          <el-button class="secondary-action" @click="go('/check/preview')">体验修正流程</el-button>
          <el-button class="primary-action" @click="go('/demo/export')">导出报告</el-button>
        </div>
      </div>
    </section>

    <section class="command-panel">
      <div class="command-head">
        <span>格式检查流程示例</span>
        <button type="button" @click="go('/demo/speed')">查看演示</button>
      </div>
      <pre><code>paperflow read thesis.docx
paperflow match --school "清华大学" --version "2023"
paperflow check --show all
paperflow fix --apply --output thesis_fixed.docx
paperflow report --format pdf --output report.pdf</code></pre>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Clock,
  DocumentChecked,
  Download,
  MagicStick,
  Upload,
  UploadFilled
} from '@element-plus/icons-vue'

const router = useRouter()
const go = (path) => router.push(path)

const summary = [
  { label: '总问题', value: '128' },
  { label: '严重问题', value: '23' },
  { label: '可自动修正', value: '94' },
  { label: '院校模板', value: '120+' }
]

const steps = [
  { title: '上传', desc: '读取论文内容', icon: Upload },
  { title: '选择规范', desc: '匹配院校模板', icon: DocumentChecked },
  { title: '检查修正', desc: '标记并应用修正', icon: MagicStick },
  { title: '导出', desc: '下载文档与报告', icon: Download }
]

const issues = [
  { name: '页边距不符合规范', desc: '正文页边距需按院校模板统一', count: 12, type: 'danger' },
  { name: '标题层级间距异常', desc: '二级标题前后间距需要调整', count: 8, type: 'warning' },
  { name: '引用格式需统一', desc: '参考文献编号与正文引用不一致', count: 27, type: 'info' }
]
</script>

<style scoped>
.submit-home {
  min-height: 100%;
  padding: 56px 20px 72px;
  color: #191713;
  background: #f7f4ee;
}

.hero-shell,
.workflow-strip,
.workspace-grid,
.command-panel {
  width: min(1180px, 100%);
  margin: 0 auto;
}

.hero-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 48px;
  align-items: center;
}

.eyebrow {
  margin: 0 0 14px;
  color: #8a6433;
  font-weight: 700;
}

.hero-copy h1 {
  max-width: 720px;
  margin: 0;
  font-size: clamp(38px, 5vw, 64px);
  line-height: 1.08;
  letter-spacing: 0;
  color: #171511;
}

.hero-desc {
  max-width: 680px;
  margin: 22px 0 30px;
  color: #6e6a61;
  font-size: 17px;
  line-height: 1.8;
}

.hero-actions,
.report-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.primary-action,
.secondary-action {
  border-radius: 8px !important;
  font-weight: 700 !important;
}

.primary-action {
  border-color: #ad7a3a !important;
  background: #ad7a3a !important;
  color: #fff !important;
  box-shadow: 0 10px 22px rgba(114, 73, 26, 0.16);
}

.primary-action:hover {
  border-color: #93632e !important;
  background: #93632e !important;
}

.secondary-action {
  border-color: #d7c9b4 !important;
  background: #fffaf2 !important;
  color: #2a2620 !important;
}

.summary-card,
.work-panel,
.command-panel {
  border: 1px solid #e4d9c8;
  border-radius: 8px;
  background: rgba(255, 252, 247, 0.88);
  box-shadow: 0 18px 42px rgba(45, 35, 24, 0.06);
}

.summary-card {
  padding: 24px;
}

.summary-head,
.panel-head,
.command-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 18px;
  color: #211d18;
  font-weight: 800;
}

.summary-head small,
.panel-head small {
  color: #9a9388;
  font-weight: 600;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.summary-item {
  padding: 18px;
  border: 1px solid #eadfce;
  border-radius: 8px;
  background: #fffdf8;
}

.summary-item strong {
  display: block;
  font-size: 34px;
  line-height: 1;
  color: #171511;
}

.summary-item span {
  display: block;
  margin-top: 10px;
  color: #7c756b;
}

.text-link,
.command-head button,
.school-row button {
  border: 0;
  background: transparent;
  color: #8a6433;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.text-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  justify-content: center;
  margin-top: 18px;
  padding: 12px;
  border: 1px solid #e4d9c8;
  border-radius: 8px;
  background: #fffaf2;
}

.workflow-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  margin-top: 46px;
  border: 1px solid #e4d9c8;
  border-radius: 8px;
  background: #fffaf2;
  overflow: hidden;
}

.workflow-step {
  display: grid;
  grid-template-columns: auto auto 1fr;
  gap: 12px;
  align-items: center;
  padding: 20px;
  border-right: 1px solid #e4d9c8;
}

.workflow-step:last-child {
  border-right: 0;
}

.step-index {
  display: inline-grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #ad7a3a;
  color: #fff;
  font-weight: 800;
  font-size: 13px;
}

.workflow-step .el-icon {
  color: #8a6433;
  font-size: 22px;
}

.workflow-step strong {
  display: block;
  color: #211d18;
}

.workflow-step p {
  margin: 2px 0 0;
  color: #7c756b;
  font-size: 13px;
}

.workspace-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-top: 18px;
}

.work-panel {
  padding: 24px;
}

.dropzone {
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 220px;
  padding: 28px;
  border: 1px dashed #c7ad88;
  border-radius: 8px;
  background: #fffdf8;
  color: #211d18;
  cursor: pointer;
}

.dropzone .el-icon {
  margin-bottom: 12px;
  color: #ad7a3a;
  font-size: 34px;
}

.dropzone strong {
  font-size: 20px;
}

.dropzone span {
  margin-top: 8px;
  color: #7c756b;
}

.school-row {
  display: grid;
  gap: 10px;
  margin-top: 18px;
}

.school-row > span {
  color: #7c756b;
  font-weight: 700;
}

.school-row div {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.school-row button {
  padding: 8px 12px;
  border: 1px solid #e4d9c8;
  border-radius: 8px;
  background: #fffdf8;
}

.report-list {
  display: grid;
  gap: 0;
  border: 1px solid #eadfce;
  border-radius: 8px;
  overflow: hidden;
}

.issue-row {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 18px;
  background: #fffdf8;
  border-bottom: 1px solid #eadfce;
}

.issue-row:last-child {
  border-bottom: 0;
}

.issue-row p {
  margin: 4px 0 0;
  color: #7c756b;
}

.issue-row em {
  color: #8a6433;
  font-style: normal;
  font-weight: 800;
}

.issue-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.issue-dot.danger { background: #d85d4a; }
.issue-dot.warning { background: #d49330; }
.issue-dot.info { background: #4d82b8; }

.report-actions {
  margin-top: 18px;
}

.command-panel {
  margin-top: 18px;
  padding: 22px;
}

.command-head {
  margin-bottom: 12px;
}

pre {
  margin: 0;
  padding: 22px;
  overflow-x: auto;
  border-radius: 8px;
  background: #181a1b;
  color: #f2eadc;
  line-height: 1.9;
}

code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 14px;
}

@media (max-width: 960px) {
  .hero-shell,
  .workspace-grid {
    grid-template-columns: 1fr;
  }

  .workflow-strip {
    grid-template-columns: repeat(2, 1fr);
  }

  .workflow-step:nth-child(2) {
    border-right: 0;
  }

  .summary-card {
    max-width: 520px;
  }
}

@media (max-width: 640px) {
  .submit-home {
    padding: 36px 16px 52px;
  }

  .hero-actions,
  .report-actions {
    display: grid;
  }

  .workflow-strip,
  .summary-grid {
    grid-template-columns: 1fr;
  }

  .workflow-step {
    border-right: 0;
    border-bottom: 1px solid #e4d9c8;
  }

  .workflow-step:last-child {
    border-bottom: 0;
  }
}
</style>
