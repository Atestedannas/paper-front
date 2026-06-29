<template>
  <div class="home apple-home">
    <section class="apple-hero">
      <div class="hero-inner">
        <h1 class="hero-heading">论文格式修改系统</h1>
        <p class="hero-subtitle">专业 · 迅捷 · 精准</p>
        <p class="hero-desc">自动检查排版、引用与页眉页脚，智能修正并导出。将精力，聚焦在研究本身。</p>
        <div class="hero-cta">
          <el-button class="hero-btn primary" size="large" @click="go('/upload')">开始格式检查</el-button>
          <el-button class="hero-btn" size="large" @click="go('/history')">查看历史</el-button>
        </div>
      </div>
    </section>

    <section class="apple-section">
      <div class="section-grid">
        <div class="panel panel-blue">
          <div class="panel-content">
            <h2 class="panel-title">一键检查</h2>
            <p class="panel-desc">上传 DOCX/PDF，即刻扫描页边距、标题层级、行间距与引用格式。</p>
            <div class="panel-actions">
              <el-button class="panel-btn primary" @click="go('/upload')">上传论文</el-button>
            </div>
          </div>
        </div>
        <div class="panel panel-mint">
          <div class="panel-content">
            <h2 class="panel-title">智能修正</h2>
            <p class="panel-desc">匹配院校规范模板，自动应用修正方案并可一键导出修正版。</p>
            <div class="panel-actions">
              <el-button class="panel-btn" @click="go('/check/preview')">体验修正流程</el-button>
            </div>
          </div>
        </div>
        <div class="panel panel-pink">
          <div class="panel-content">
            <h2 class="panel-title">院校规范库</h2>
            <p class="panel-desc">已收录 120+ 所高校格式标准，支持自定义模板与导入Word模板。</p>
            <div class="panel-actions">
              <el-button class="panel-btn" @click="go('/upload')">选择规范 / 自定义</el-button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="apple-feature">
      <div class="feature-grid">
        <div class="feature-item feature-indigo">
          <h3 class="feature-title">极速与准确</h3>
          <p class="feature-desc">针对页边距、正文与标题规范、引用标准进行逐项校验与提示。</p>
          <div class="feature-actions">
            <el-button class="feature-btn" @click="go('/demo/speed')">查看演示</el-button>
          </div>
        </div>
        <div class="feature-item feature-amber">
          <h3 class="feature-title">模板与自定义</h3>
          <p class="feature-desc">内置院校模板，支持 Word 模板导入与表单细粒度设置。</p>
          <div class="feature-actions">
            <el-button class="feature-btn" @click="go('/demo/template')">体验模板编辑</el-button>
          </div>
        </div>
        <div class="feature-item feature-emerald">
          <h3 class="feature-title">整洁的导出</h3>
          <p class="feature-desc">修正完成后，可直接下载修正版 DOCX，亦可生成报告与历史记录。</p>
          <div class="feature-actions">
            <el-button class="feature-btn" @click="go('/demo/export')">预览导出效果</el-button>
          </div>
        </div>
      </div>
    </section>

    <section class="apple-cta">
      <div class="cta-inner">
        <h2 class="cta-title">专注内容，让格式更简单</h2>
        <div class="cta-actions">
          <el-button class="cta-btn primary" size="large" @click="go('/upload')">立即开始</el-button>
          <el-button class="cta-btn" size="large" @click="go('/contact')">联系我们</el-button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
const go = (p) => router.push(p)
</script>

<style scoped>
/* 靛蓝学术风首页 */
.apple-home { background: transparent; }
.apple-hero {
  padding: 84px 20px 64px;
  text-align: center;
  background:
    radial-gradient(900px 420px at 50% -20%, rgba(79, 70, 229, 0.08), transparent 70%);
}
.hero-inner { max-width: 980px; margin: 0 auto; }
.hero-heading {
  margin: 0;
  font-size: 56px;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--text-strong);
  line-height: 1.1;
}
.hero-subtitle {
  margin: 14px 0 8px;
  font-size: 22px;
  color: var(--color-primary);
  font-weight: 700;
  letter-spacing: 0.02em;
}
.hero-desc {
  margin: 0 auto 28px;
  max-width: 720px;
  font-size: 16px;
  color: var(--text-muted);
  line-height: 1.7;
}
.hero-cta { display: inline-flex; gap: 12px; }
.hero-btn { border-radius: var(--radius-md) !important; padding: 12px 26px !important; font-weight: 600 !important; }
.hero-btn.primary {
  background: var(--color-primary) !important;
  color: #fff !important;
  border: none !important;
  box-shadow: var(--shadow-primary);
}
.hero-btn.primary:hover {
  background: var(--color-primary-hover) !important;
}
.apple-section { padding: 32px 20px; background: transparent; }
.section-grid {
  max-width: 1200px; margin: 0 auto;
  display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;
}
.panel {
  border-radius: var(--radius-xl); padding: 30px; min-height: 220px;
  display: flex; align-items: center;
  background: var(--bg-card); border: 1px solid var(--border-base);
  box-shadow: var(--shadow-sm);
  transition: transform var(--transition-normal), box-shadow var(--transition-normal);
}
.panel:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }
.panel-blue { background: linear-gradient(135deg, var(--color-primary-soft), var(--bg-card)); }
.panel-mint { background: linear-gradient(135deg, var(--success-soft), var(--bg-card)); }
.panel-pink { background: linear-gradient(135deg, #FBF5FF, var(--bg-card)); }
.panel-title { margin: 0 0 8px; font-size: 22px; font-weight: 700; color: var(--text-strong); }
.panel-desc { margin: 0 0 16px; color: var(--text-muted); font-size: 15px; line-height: 1.6; }
.panel-btn { border-radius: var(--radius-md) !important; }
.panel-btn.primary {
  background: var(--color-primary) !important; color: #fff !important; border: none !important;
}
.apple-feature { padding: 32px 20px 16px; background: transparent; }
.feature-grid {
  max-width: 1200px; margin: 0 auto;
  display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;
}
.feature-item {
  background: var(--bg-card); border: 1px solid var(--border-base);
  border-radius: var(--radius-lg); padding: 24px;
  display: flex; flex-direction: column;
  box-shadow: var(--shadow-sm);
  transition: transform var(--transition-normal), box-shadow var(--transition-normal);
}
.feature-item:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }
.feature-indigo { background: linear-gradient(160deg, var(--color-primary-soft), var(--bg-card)); }
.feature-amber { background: linear-gradient(160deg, var(--warning-soft), var(--bg-card)); }
.feature-emerald { background: linear-gradient(160deg, var(--success-soft), var(--bg-card)); }
.feature-title { margin: 0 0 8px; font-size: 18px; font-weight: 700; color: var(--text-strong); }
.feature-desc { margin: 0 0 16px; color: var(--text-muted); line-height: 1.7; font-size: 14px; }
.feature-actions { margin-top: auto; }
.feature-btn {
  border-radius: var(--radius-md) !important;
  border: 1px solid var(--border-base) !important;
  background: var(--bg-card) !important;
  color: var(--color-primary) !important;
  font-weight: 600 !important;
}
.feature-btn:hover {
  background: var(--color-primary-soft) !important;
  border-color: var(--color-primary) !important;
}
.apple-cta { padding: 56px 20px 80px; text-align: center; background: transparent; }
.cta-inner { max-width: 980px; margin: 0 auto; }
.cta-title { margin: 0 0 18px; font-size: 28px; font-weight: 800; color: var(--text-strong); }
.cta-actions { display: inline-flex; gap: 12px; }
.cta-btn { border-radius: var(--radius-md) !important; padding: 12px 26px !important; font-weight: 600 !important; }
.cta-btn.primary {
  background: var(--color-primary) !important; color: #fff !important; border: none !important;
  box-shadow: var(--shadow-primary);
}
.cta-btn.primary:hover { background: var(--color-primary-hover) !important; }
@media (max-width: 768px) { .hero-heading { font-size: 36px; } .hero-subtitle { font-size: 18px; } }
</style>
