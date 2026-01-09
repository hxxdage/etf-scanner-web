/**
 * ETF相关API
 */
import request from './request'

export default {
  /**
   * 获取ETF基本信息
   * @param {String} code ETF代码
   */
  getInfo(code) {
    return request({
      url: `/etf/${code}/info`,
      method: 'get'
    })
  },

  /**
   * 获取历史行情
   * @param {String} code ETF代码
   * @param {Object} params { start_date, end_date, limit }
   */
  getQuotes(code, params = {}) {
    return request({
      url: `/etf/${code}/quotes`,
      method: 'get',
      params
    })
  },

  /**
   * 获取突破历史
   * @param {String} code ETF代码
   * @param {Number} limit 返回数量
   */
  getBreakthroughHistory(code, limit = 10) {
    return request({
      url: `/etf/${code}/breakthrough-history`,
      method: 'get',
      params: { limit }
    })
  },

  /**
   * 获取成分股
   * @param {String} code ETF代码
   * @param {Number} topN 返回数量
   */
  getHoldings(code, topN = 20) {
    return request({
      url: `/etf/${code}/holdings`,
      method: 'get',
      params: { top_n: topN }
    })
  },

  /**
   * 获取融资融券数据
   * @param {String} code ETF代码
   */
  getMargin(code) {
    return request({
      url: `/etf/${code}/margin`,
      method: 'get'
    })
  },

  /**
   * 获取ETF趋势数据（用于小图展示）
   * @param {String} code ETF代码
   * @param {Number} days 天数
   */
  getTrend(code, days = 30) {
    return request({
      url: `/etf/${code}/trend`,
      method: 'get',
      params: { days }
    })
  },

  /**
   * 批量获取ETF趋势数据
   * @param {Array} codes ETF代码列表
   * @param {Number} days 天数
   */
  getBatchTrend(codes, days = 30) {
    return request({
      url: '/etf/batch-trend',
      method: 'post',
      data: { codes, days }
    })
  }
}
