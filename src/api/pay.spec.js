import { beforeEach, describe, expect, it, vi } from 'vitest'
import request from '../utils/request'
import { queryAlipayResult, queryWechatResult } from './pay'

vi.mock('../utils/request', () => ({
  default: vi.fn()
}))

vi.mock('element-plus', () => ({
  ElMessage: {
    success: vi.fn()
  }
}))

describe('pay api status queries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('queries alipay order status through the order detail endpoint', async () => {
    request.mockResolvedValue({ data: { order_status: 'completed' } })

    await queryAlipayResult('order-1')

    expect(request).toHaveBeenCalledWith({
      url: '/api/order/order-1',
      method: 'GET'
    })
  })

  it('queries wechat order status through the order detail endpoint', async () => {
    request.mockResolvedValue({ data: { order_status: 'completed' } })

    await queryWechatResult('order-1')

    expect(request).toHaveBeenCalledWith({
      url: '/api/order/order-1',
      method: 'GET'
    })
  })
})
