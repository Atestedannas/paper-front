<template>
  <div class="main-layout">
    <header v-if="!isAdmin" class="app-header">
      <div class="header-inner">
        <router-link to="/" class="brand-link" aria-label="论文格式修改系统首页">
          <span class="brand-mark"><el-icon><Document /></el-icon></span>
          <span class="brand-name">论文格式修改系统</span>
        </router-link>

        <nav class="nav-menu" aria-label="主导航">
          <router-link v-if="isAuthenticated" to="/upload" class="nav-item">
            <el-icon><UploadFilled /></el-icon><span>论文上传</span>
          </router-link>
          <router-link v-if="isAuthenticated" to="/history" class="nav-item">
            <el-icon><Clock /></el-icon><span>论文历史</span>
          </router-link>
          <router-link to="/community" class="nav-item">交流社区</router-link>
          <router-link to="/contact" class="nav-item">联系我们</router-link>
        </nav>

        <div class="user-info">
          <el-dropdown v-if="isAuthenticated" @command="handleUserCommand">
            <button class="user-trigger" type="button">
              <el-avatar :size="30" :src="resolveAvatarUrl(user?.avatar)"><el-icon><User /></el-icon></el-avatar>
              <span class="username">{{ user?.username || '用户' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人资料</el-dropdown-item>
                <el-dropdown-item command="history">论文历史</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <router-link v-else to="/login" class="login-btn">登录</router-link>
        </div>
      </div>
    </header>

    <main class="main-content"><router-view /></main>

    <DisclaimerModal
      v-if="!isAdmin"
      v-model:visible="showDisclaimer"
      @ack="onDisclaimerAck"
    />

    <footer v-if="!isAdmin" class="footer">论文格式修改系统 · 让格式检查更清晰</footer>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowDown, Clock, Document, UploadFilled, User } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { resolveAvatarUrl } from '@/utils/avatar'
import DisclaimerModal from '../DisclaimerModal.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const isAuthenticated = computed(() => userStore.isLoggedIn)
const user = computed(() => userStore.user)
const isAdmin = computed(() => route.path.startsWith('/admin'))
const showDisclaimer = ref(false)

const maybeShowDisclaimer = (path) => {
  if (!sessionStorage.getItem('disclaimer_ack') && path.startsWith('/upload')) {
    showDisclaimer.value = true
  }
}

onMounted(() => maybeShowDisclaimer(route.path))
watch(() => route.path, maybeShowDisclaimer)

const onDisclaimerAck = () => sessionStorage.setItem('disclaimer_ack', '1')

const handleUserCommand = async (command) => {
  if (command === 'profile') return router.push('/profile')
  if (command === 'history') return router.push('/history')
  if (command !== 'logout') return
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '退出登录', {
      confirmButtonText: '退出',
      cancelButtonText: '取消',
      type: 'warning'
    })
    userStore.logout()
    ElMessage.success('已退出登录')
    router.push('/')
  } catch {
    // User cancelled.
  }
}
</script>

<style scoped>
.main-layout { min-height: 100vh; display: flex; flex-direction: column; background: #f5f7fa; }
.app-header { height: 64px; background: #fff; border-bottom: 1px solid #e5e7eb; position: sticky; top: 0; z-index: 100; }
.header-inner { width: min(1440px, calc(100% - 48px)); height: 100%; margin: 0 auto; display: flex; align-items: center; gap: 36px; }
.brand-link { display: flex; align-items: center; gap: 10px; color: #111827; text-decoration: none; flex: 0 0 auto; }
.brand-mark { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 8px; background: #111827; color: #fff; font-size: 18px; }
.brand-name { font-size: 17px; font-weight: 750; }
.nav-menu { display: flex; align-items: center; gap: 6px; flex: 1; }
.nav-item { min-height: 38px; padding: 0 12px; display: inline-flex; align-items: center; gap: 6px; border-radius: 7px; color: #667085; font-size: 14px; font-weight: 600; text-decoration: none; }
.nav-item:hover, .nav-item.router-link-active { color: #111827; background: #f2f4f7; }
.user-info { margin-left: auto; }
.user-trigger { border: 0; background: transparent; min-height: 40px; display: flex; align-items: center; gap: 8px; padding: 4px 8px; border-radius: 7px; color: #344054; cursor: pointer; }
.user-trigger:hover { background: #f2f4f7; }
.username { font-size: 14px; font-weight: 650; }
.login-btn { display: inline-flex; align-items: center; justify-content: center; height: 38px; padding: 0 18px; background: #111827; color: #fff; border-radius: 7px; font-weight: 650; text-decoration: none; }
.main-content { flex: 1; padding: 0; }
.footer { padding: 20px; color: #98a2b3; text-align: center; font-size: 13px; border-top: 1px solid #eaecf0; background: #fff; }
@media (max-width: 760px) {
  .app-header { height: auto; position: relative; }
  .header-inner { width: 100%; padding: 12px 16px; flex-wrap: wrap; gap: 10px; }
  .brand-name { font-size: 15px; }
  .nav-menu { order: 3; flex: 0 0 100%; width: 100%; justify-content: center; overflow-x: auto; border-top: 1px solid #eaecf0; padding-top: 8px; }
  .nav-item { white-space: nowrap; padding: 0 10px; }
  .username { display: none; }
}
</style>
