import request from '@/api/request'

/**
 * 商品相关接口示例，接入后端时按实际接口调整路径与参数。
 */

/**
 * 商品列表
 * @param {{ page?: number, pageSize?: number, keyword?: string, categoryId?: number|string, sort?: string }} params
 */
export function getProductList(params) {
  return request.get('/products', { params })
}

/** 商品详情 */
export function getProductDetail(id) {
  return request.get(`/products/${id}`)
}

/** 商品分类 */
export function getCategories() {
  return request.get('/categories')
}

/** 首页轮播图 */
export function getBanners() {
  return request.get('/home/banners')
}

/** 首页推荐商品 */
export function getRecommendProducts(params) {
  return request.get('/home/recommend', { params })
}
