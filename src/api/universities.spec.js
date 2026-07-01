import { beforeEach, describe, expect, it, vi } from 'vitest'
import request from '../utils/request'
import { importUniversityTemplate } from './universities'

vi.mock('../utils/request', () => ({
  default: vi.fn()
}))

describe('universities api', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('imports university templates through the backend admin parser endpoint', async () => {
    const formData = new FormData()
    request.mockResolvedValue({ data: { ok: true } })

    await importUniversityTemplate(formData)

    expect(request).toHaveBeenCalledWith({
      url: '/api/v1/admin/universities/parse-template',
      method: 'POST',
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  })
})
