import request from '@/api/request'

/**
 * 订单相关接口示例，接入后端时按实际业务流程调整。
 */

/** 创建订单 */
export function createOrder(data) {
  return request.post('/orders', data)
}

/** 订单列表 */
export function getOrderList(params) {
  return request.get('/orders', { params })
}

/** 订单详情 */
export function getOrderDetail(id) {
  return request.get(`/orders/${id}`)
}

/** 取消订单 */
export function cancelOrder(id) {
  return request.post(`/orders/${id}/cancel`)
}

/** 支付订单 */
export function payOrder(id, data) {
  return request.post(`/orders/${id}/pay`, data)
}
