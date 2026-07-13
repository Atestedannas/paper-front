<template>
  <div class="admin-login-container">
    <div class="login-wrapper">
      <div class="login-header">
        <h1 class="login-title">论文格式检查系统</h1>
        <p class="login-subtitle">管理员登录</p>
      </div>
      <el-card class="login-card" shadow="hover">
        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="login-form"
          @submit.prevent="handleLogin"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入管理员账号"
              size="large"
            >
              <template #prefix>
                <el-icon><User /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入管理员密码"
              size="large"
              show-password
            >
              <template #prefix>
                <el-icon><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>
  
          <el-form-item class="login-actions">
            <el-button
              type="primary"
              class="login-button"
              size="large"
              block
              native-type="submit"
              :loading="loading"
            >
              登录
            </el-button>
          </el-form-item>
          <div class="login-footer">
            <el-link type="primary" @click="navigateToForgotPassword" style="font-size: 14px;">
              忘记密码？
            </el-link>
          </div>
        </el-form>
      </el-card>
      <div class="login-copyright">
        <p>&copy; {{ new Date().getFullYear() }} 论文格式检查系统. 保留所有权利.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { adminLogin } from '../../api/admin'
import { useUserStore } from '../../stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const loginFormRef = ref()
const loading = ref(false)

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
  captcha: ''
})

// 表单验证规则
const loginRules = reactive({
  username: [
    { required: true, message: '请输入管理员账号', trigger: 'blur' },
    { min: 4, max: 20, message: '账号长度在 4 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入管理员密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],

})

// 登录处理
const handleLogin = async () => {
  if (!loginFormRef.value) return

  try {
    await loginFormRef.value.validate()
    loading.value = true

    // 调用管理员登录API
    const response = await adminLogin(loginForm.username, loginForm.password)

    const role = response?.user?.role
    if (role !== 'admin' && role !== 'super_admin') {
      throw new Error('当前账号没有后台管理权限')
    }

    userStore.setAuthSession(response)
    await userStore.loadUserPermissions()

    ElMessage.success('登录成功')

    // 跳转到管理员后台首页
    const redirect = route.query.redirect || '/admin'
    router.push(redirect)
  } catch (error) {

    ElMessage.error(
      error.response?.data?.msg ||
      error.response?.data?.message ||
      error.message ||
      '登录失败，请检查账号和密码'
    )
  } finally {
    loading.value = false
  }
}


// 跳转到忘记密码页面
const navigateToForgotPassword = () => {
  router.push('/admin/forgot-password')
}

</script>

<style scoped>
.admin-login-container {
  width: 100%;
  height: 100vh;
  background: #f4f6f8;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-wrapper {
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
  color: #111827;
}

.login-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 8px 0;
}

.login-subtitle {
  font-size: 1.2rem;
  margin: 0;
  color: #64748b;
}

.login-card {
  width: 100%;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  background: white;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.login-form {
  padding: 32px;
}

.login-actions {
  margin-top: 24px;
}

.login-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  background: #111827;
  border-color: #111827;
  border-radius: 8px;
}

.login-button:hover {
  color: #fff;
  background: #1f2937;
  border-color: #1f2937;
}

.login-footer {
  text-align: center;
  margin-top: 16px;
}

.captcha-image-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.captcha-image {
  width: 120px;
  height: 40px;
  border-radius: 4px;
  cursor: pointer;
  object-fit: cover;
}

.captcha-refresh {
  cursor: pointer;
  color: #606266;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.captcha-refresh:hover {
  color: #409eff;
}

.login-copyright {
  margin-top: 32px;
  color: #64748b;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 576px) {
  .login-title {
    font-size: 2rem;
  }

  .login-subtitle {
    font-size: 1rem;
  }

  .login-form {
    padding: 24px;
  }

  .login-button {
    height: 44px;
    font-size: 14px;
  }
}
</style>
