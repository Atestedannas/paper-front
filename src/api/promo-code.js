import request from '../utils/request'

export const redeemPromoCode = (code, serviceType = 'check_and_fix') => request({
  url: '/api/v1/promo-codes/redeem',
  method: 'POST',
  data: { code, service_type: serviceType }
})

export const getPromoCodes = (params = {}) => request({
  url: '/api/v1/admin/promo-codes',
  method: 'GET',
  params
})

export const generatePromoCodes = (data) => request({
  url: '/api/v1/admin/promo-codes',
  method: 'POST',
  data
})

export const setPromoCodeActive = (id, isActive) => request({
  url: `/api/v1/admin/promo-codes/${id}/status`,
  method: 'PATCH',
  data: { is_active: isActive }
})

export const getPromoCodeGrants = (id) => request({
  url: `/api/v1/admin/promo-codes/${id}/grants`,
  method: 'GET'
})
