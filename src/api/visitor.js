/**
 * 访客统计API
 */
import request from './request'

export default {
  /**
   * 记录访问
   */
  track(data) {
    return request({
      url: '/visitor/track',
      method: 'post',
      data
    })
  },

  /**
   * 获取统计概览
   */
  getOverview() {
    return request({
      url: '/visitor/stats/overview',
      method: 'get'
    })
  },

  /**
   * 获取访问趋势
   */
  getTrend(days = 7) {
    return request({
      url: '/visitor/stats/trend',
      method: 'get',
      params: { days }
    })
  },

  /**
   * 获取页面统计
   */
  getPageStats(days = 7) {
    return request({
      url: '/visitor/stats/pages',
      method: 'get',
      params: { days }
    })
  },

  /**
   * 获取设备统计
   */
  getDeviceStats(days = 7) {
    return request({
      url: '/visitor/stats/devices',
      method: 'get',
      params: { days }
    })
  },

  /**
   * 获取最近访问记录
   */
  getRecentVisits(limit = 50) {
    return request({
      url: '/visitor/stats/recent',
      method: 'get',
      params: { limit }
    })
  }
}
