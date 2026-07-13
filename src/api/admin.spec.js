import { beforeEach, describe, expect, it, vi } from 'vitest'
import request from '../utils/request'
import { adminLogin } from './admin'

vi.mock('../utils/request', () => ({
  default: vi.fn()
}))

vi.mock('element-plus', () => ({
  ElMessage: {
    error: vi.fn()
  }
}))

describe('admin api', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('posts the admin credentials to the backend login endpoint', async () => {
    const payload = { access_token: 'token', user: { role: 'admin' } }
    request.mockResolvedValue(payload)

    await expect(adminLogin('admin@example.com', 'secret123')).resolves.toBe(payload)

    expect(request).toHaveBeenCalledWith({
      url: '/api/auth/login',
      method: 'POST',
      data: {
        email: 'admin@example.com',
        password: 'secret123'
      }
    })
  })
})
