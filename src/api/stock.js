/**
 * 个股相关API
 */
import request from './request'

export default {
  /**
   * 获取个股基本信息
   * @param {String} code 股票代码
   */
  getInfo(code) {
    return request({
      url: `/stock/${code}/info`,
      method: 'get'
    })
  },

  /**
   * 获取历史行情
   * @param {String} code 股票代码
   * @param {Object} params { limit }
   */
  getQuotes(code, params = {}) {
    return request({
      url: `/stock/${code}/quotes`,
      method: 'get',
      params
    })
  },

  /**
   * 获取融资融券数据
   * @param {String} code 股票代码
   */
  getMargin(code) {
    return request({
      url: `/stock/${code}/margin`,
      method: 'get'
    })
  },

  /**
   * 批量获取个股趋势数据
   * @param {Array} codes 股票代码列表
   * @param {Number} days 天数
   */
  getBatchTrend(codes, days = 30) {
    return request({
      url: '/stock/batch-trend',
      method: 'post',
      data: { codes, days }
    })
  }
}
