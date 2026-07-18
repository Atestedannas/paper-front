import { beforeEach, describe, expect, it, vi } from 'vitest'
import request from '../utils/request'
import { createPayment } from './order'

vi.mock('../utils/request', () => ({
  default: vi.fn()
}))

vi.mock('element-plus', () => ({
  ElMessage: {
    success: vi.fn()
  }
}))

describe('order api payments', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('passes alipay precreate payment type for scan payment', async () => {
    request.mockResolvedValue({ id: 'payment-1' })

    await createPayment('order-1', 'alipay', 'precreate')

    expect(request).toHaveBeenCalledWith({
      url: '/api/payment',
      method: 'POST',
      data: {
        order_id: 'order-1',
        payment_method: 'alipay',
        payment_type: 'precreate'
      }
    })
  })

  it('passes alipay auto payment type for fallback payment', async () => {
    request.mockResolvedValue({ id: 'payment-1' })

    await createPayment('order-1', 'alipay', 'auto')

    expect(request).toHaveBeenCalledWith({
      url: '/api/payment',
      method: 'POST',
      data: {
        order_id: 'order-1',
        payment_method: 'alipay',
        payment_type: 'auto'
      }
    })
  })
})
