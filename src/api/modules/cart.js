import request from '@/api/request'

/**
 * 购物车目前由 Pinia + localStorage 维护（见 src/stores/cart.js）。
 * 接入后端后，可以逐步把 store 中的操作替换为下面的服务端购物车接口。
 */

/** 获取购物车 */
export function getCart() {
  return request.get('/cart')
}

/** 加入购物车 */
export function addCartItem(data) {
  return request.post('/cart/items', data)
}

/** 修改购物车条目（数量、规格等） */
export function updateCartItem(id, data) {
  return request.put(`/cart/items/${id}`, data)
}

/** 删除购物车条目 */
export function removeCartItem(id) {
  return request.delete(`/cart/items/${id}`)
}

/** 清空购物车 */
export function clearCart() {
  return request.delete('/cart')
}
