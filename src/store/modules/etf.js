/**
 * ETF详情状态管理
 */
import etfApi from '@/api/etf'
import newsApi from '@/api/news'

const state = {
  currentEtf: null,
  quotes: [],
  news: [],
  sentiment: null
}

const mutations = {
  SET_CURRENT_ETF(state, etf) {
    state.currentEtf = etf
  },
  SET_QUOTES(state, quotes) {
    state.quotes = quotes
  },
  SET_NEWS(state, news) {
    state.news = news
  },
  SET_SENTIMENT(state, sentiment) {
    state.sentiment = sentiment
  }
}

const actions = {
  // 加载ETF信息
  async loadEtfInfo({ commit }, code) {
    try {
      const data = await etfApi.getInfo(code)
      commit('SET_CURRENT_ETF', data)
      return data
    } catch (error) {
      console.error('loadEtfInfo error:', error)
      return null
    }
  },

  // 加载行情数据
  async loadQuotes({ commit }, { code, limit = 60 }) {
    try {
      const data = await etfApi.getQuotes(code, { limit })
      commit('SET_QUOTES', data)
      return data
    } catch (error) {
      console.error('loadQuotes error:', error)
      return []
    }
  },

  // 加载新闻
  async loadNews({ commit }, { code, page = 1, page_size = 20 }) {
    try {
      const data = await newsApi.getNewsList(code, { page, page_size })
      commit('SET_NEWS', data.items || [])
      return data
    } catch (error) {
      console.error('loadNews error:', error)
      return { items: [] }
    }
  },

  // 加载情感分析
  async loadSentiment({ commit }, code) {
    try {
      const data = await newsApi.getSentiment(code)
      commit('SET_SENTIMENT', data)
      return data
    } catch (error) {
      console.error('loadSentiment error:', error)
      return null
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
