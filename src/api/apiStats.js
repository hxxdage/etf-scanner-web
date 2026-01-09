/**
 * API调用统计接口
 */
import request from './request'

export default {
  /**
   * 获取统计概览
   */
  getOverview() {
    return request({
      url: '/api-stats/overview',
      method: 'get'
    })
  },

  /**
   * 获取调用趋势
   */
  getTrend(days = 7) {
    return request({
      url: '/api-stats/trend',
      method: 'get',
      params: { days }
    })
  },

  /**
   * 获取端点统计
   */
  getEndpointStats(days = 7) {
    return request({
      url: '/api-stats/endpoints',
      method: 'get',
      params: { days }
    })
  },

  /**
   * 获取状态码统计
   */
  getStatusStats(days = 7) {
    return request({
      url: '/api-stats/status',
      method: 'get',
      params: { days }
    })
  },

  /**
   * 获取最近调用记录
   */
  getRecentCalls(limit = 50) {
    return request({
      url: '/api-stats/recent',
      method: 'get',
      params: { limit }
    })
  },

  /**
   * 获取性能统计
   */
  getPerformanceStats(days = 7) {
    return request({
      url: '/api-stats/performance',
      method: 'get',
      params: { days }
    })
  }
}
