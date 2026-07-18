import { describe, expect, it } from 'vitest'
import { resolveLoginPath } from './auth-route'

describe('resolveLoginPath', () => {
  it('keeps admin authentication on the admin login page', () => {
    expect(resolveLoginPath('/admin')).toBe('/admin/login')
    expect(resolveLoginPath('/admin/settings/billing')).toBe('/admin/login')
    expect(resolveLoginPath('/dashboard')).toBe('/login')
  })
})
