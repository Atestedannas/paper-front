<template>
  <div class="main-layout">
    <!-- 全局背景 -->
    <GlobalMapBackground />

    <!-- 顶部导航栏 -->
    <el-header v-if="!isAdmin" class="header glass-bar">
      <div class="header-content">
        <router-link to="/" class="brand-link">
          <span class="brand-mark">论</span>
          <span class="brand-name">论文格式修改系统</span>
        </router-link>
        
        <div class="nav-menu">
          <template v-if="isAuthenticated">
            <router-link to="/upload" class="nav-item">论文上传</router-link>
            <router-link to="/history" class="nav-item">检查历史</router-link>
            <router-link to="/contact" class="nav-item">联系我们</router-link>
            <router-link to="/community" class="nav-item">交流社区</router-link>
          </template>
          <template v-else>
            <router-link to="/contact" class="nav-item">联系我们</router-link>
            <router-link to="/community" class="nav-item">交流社区</router-link>
          </template>
        </div>
        
        <div class="user-info">
          <template v-if="isAuthenticated">
            <el-dropdown @command="handleUserCommand">
              <span class="user-dropdown">
                <el-avatar :size="32" :src="resolveAvatarUrl(user?.avatar)" />
                <span class="username">{{ user?.username || '用户' }}</span>
                <el-icon><arrow-down /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>

  
                  <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <router-link to="/login" class="login-btn">登录</router-link>
          </template>
        </div>
      </div>
    </el-header>
    
    <!-- 主要内容区域 -->
    <el-main class="main-content">
      <router-view />
    </el-main>
    
    <!-- 免责声明弹窗 -->
    <DisclaimerModal
      v-if="!isAdmin"
      v-model:visible="showDisclaimer"
      @ack="onDisclaimerAck"
    />
    
    <!-- 底部信息 -->
    <el-footer v-if="!isAdmin" class="footer">
      <div class="footer-content">
        <p>&copy; 2024 论文格式检查系统. 保留所有权利.</p>
      </div>
    </el-footer>
  </div>
</template>

<script setup>
import { computed, onMounted, watch, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'
import { resolveAvatarUrl } from '@/utils/avatar'
import GlobalMapBackground from '../GlobalMapBackground.vue'
import DisclaimerModal from '../DisclaimerModal.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const isAuthenticated = computed(() => userStore.isLoggedIn)
const user = computed(() => userStore.user)

const showDisclaimer = ref(false)
const isAdmin = computed(() => route.path.startsWith('/admin'))

// 在组件挂载时打印认证状态
onMounted(() => {

  
  // 路由为上传页且本会话未提示则显示
  const ack = sessionStorage.getItem('disclaimer_ack')
  if (!ack && route.path.startsWith('/upload')) {
    showDisclaimer.value = true
  }
})

// 监听认证状态变化
watch(isAuthenticated, (newValue, oldValue) => {
  
})

// 监听路由变化，在进入上传页时触发一次
watch(
  () => route.path,
  (p) => {
    const ack = sessionStorage.getItem('disclaimer_ack')
    if (!ack && p.startsWith('/upload')) {
      showDisclaimer.value = true
    }
  }
)

const onDisclaimerAck = () => {
  sessionStorage.setItem('disclaimer_ack', '1')
}

const handleUserCommand = async (command) => {
  switch (command) {
    case 'profile':
      router.push('/settings')
      break
    case 'settings':
      router.push('/settings')
      break
    case 'logout':
      try {
        await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        userStore.logout()
        ElMessage.success('已退出登录')
        router.push('/')
      } catch {
        // 用户取消操作
      }
      break
  }
}
</script>

<style scoped>
.main-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--border-base);
  padding: 0;
  height: 60px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 20px;
  gap: 24px;
}

.brand-link,
.logo-link {
  text-decoration: none;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 220px;
  color: var(--text-strong);
}

.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--color-primary);
  color: #fff;
  font-weight: 800;
  font-size: 16px;
  box-shadow: var(--shadow-primary);
}

.brand-name {
  font-weight: 800;
  letter-spacing: 0;
}

.logo h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
}

.nav-item {
  text-decoration: none;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.9rem;
  padding: 7px 12px;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.nav-item:hover {
  color: var(--color-primary);
  background-color: var(--color-primary-soft);
}

.nav-item.router-link-active {
  color: var(--color-primary);
  background-color: var(--color-primary-soft);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: var(--radius-md);
  transition: background-color var(--transition-fast);
}

.user-dropdown:hover {
  background-color: var(--color-primary-soft);
}

.username {
  font-weight: 600;
  color: var(--text-base);
}

.login-btn {
  text-decoration: none;
  padding: 8px 18px;
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: 0.92rem;
  transition: all var(--transition-fast);
  color: var(--color-primary);
  border: 1px solid var(--color-primary);
  background: var(--bg-card);
}

.login-btn:hover {
  background-color: var(--color-primary);
  color: #fff;
  box-shadow: var(--shadow-primary);
}

.main-content {
  flex: 1;
  padding: 0;
  background-color: transparent;
}

.footer {
  background: rgba(255, 255, 255, 0.86);
  border-top: 1px solid var(--border-base);
  text-align: center;
  padding: 14px 0;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
  color: var(--text-muted);
  font-size: 0.85rem;
}

@media (max-width: 768px) {
  .header {
    height: auto;
    position: relative;
  }

  .header-content {
    flex-wrap: wrap;
    padding: 12px 16px;
    gap: 10px;
  }

  .brand-link {
    min-width: 0;
  }

  .nav-menu {
    order: 3;
    width: 100%;
    flex: 0 0 100%;
    overflow-x: auto;
  }

  .nav-item {
    white-space: nowrap;
  }

  .username {
    display: none;
  }
}
</style>
