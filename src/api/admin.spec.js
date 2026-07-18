import { beforeEach, describe, expect, it, vi } from 'vitest'
import request from '../utils/request'
import { adminLogin, deleteOrder, getOrders } from './admin'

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

  it('passes pagination and permanently deletes an order', async () => {
    request.mockResolvedValue({ items: [], total: 0 })

    await getOrders({ page: 2, page_size: 20 })
    await deleteOrder('order-id')

    expect(request).toHaveBeenNthCalledWith(1, {
      url: '/api/v1/admin/orders',
      method: 'GET',
      params: { page: 2, page_size: 20 }
    })
    expect(request).toHaveBeenNthCalledWith(2, {
      url: '/api/v1/admin/orders/order-id',
      method: 'DELETE'
    })
  })
})
