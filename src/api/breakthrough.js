/**
 * 突破记录相关API
 */
import request from './request'

export default {
  /**
   * 获取突破列表
   * @param {Object} params { date, page, page_size, sort_by, order }
   */
  getBreakthroughList(params) {
    return request({
      url: '/breakthrough/list',
      method: 'get',
      params
    })
  },

  /**
   * 获取可用日期列表
   * @param {Number} limit 返回数量
   */
  getAvailableDates(limit = 30) {
    return request({
      url: '/breakthrough/dates',
      method: 'get',
      params: { limit }
    })
  },

  /**
   * 获取最新突破
   */
  getLatest() {
    return request({
      url: '/breakthrough/latest',
      method: 'get'
    })
  },

  /**
   * 获取统计信息
   * @param {String} date 日期
   */
  getStats(date) {
    return request({
      url: '/breakthrough/stats',
      method: 'get',
      params: { date }
    })
  }
}
