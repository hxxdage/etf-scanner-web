/**
 * 新闻相关API
 */
import request from './request'

export default {
  /**
   * 获取新闻列表
   * @param {String} code ETF代码
   * @param {Object} params { page, page_size }
   */
  getNewsList(code, params = {}) {
    return request({
      url: `/news/${code}`,
      method: 'get',
      params
    })
  },

  /**
   * 获取情感分析
   * @param {String} code ETF代码
   */
  getSentiment(code) {
    return request({
      url: `/news/${code}/sentiment`,
      method: 'get'
    })
  }
}
