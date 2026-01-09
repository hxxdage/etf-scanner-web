/**
 * 突破记录状态管理
 */
import breakthroughApi from '@/api/breakthrough'
import { getStorage, setStorage } from '@/utils/storage'
import { CACHE_KEYS } from '@/config'

const state = {
  selectedDate: getStorage(CACHE_KEYS.SELECTED_DATE) || '',
  availableDates: [],
  sortBy: getStorage(CACHE_KEYS.SORT_TYPE) || 'amount',
  breakthroughList: [],
  stats: null
}

const mutations = {
  SET_SELECTED_DATE(state, date) {
    state.selectedDate = date
    setStorage(CACHE_KEYS.SELECTED_DATE, date)
  },
  SET_AVAILABLE_DATES(state, dates) {
    state.availableDates = dates
  },
  SET_SORT_BY(state, sortBy) {
    state.sortBy = sortBy
    setStorage(CACHE_KEYS.SORT_TYPE, sortBy)
  },
  SET_BREAKTHROUGH_LIST(state, list) {
    state.breakthroughList = list
  },
  SET_STATS(state, stats) {
    state.stats = stats
  }
}

const actions = {
  // 加载可用日期
  async loadAvailableDates({ commit }) {
    try {
      const dates = await breakthroughApi.getAvailableDates()
      commit('SET_AVAILABLE_DATES', dates)
      if (dates.length > 0 && !state.selectedDate) {
        commit('SET_SELECTED_DATE', dates[0])
      }
      return dates
    } catch (error) {
      console.error('loadAvailableDates error:', error)
      return []
    }
  },

  // 加载突破列表
  async loadBreakthroughList({ state, commit }, params = {}) {
    try {
      const data = await breakthroughApi.getBreakthroughList({
        date: state.selectedDate,
        sort_by: state.sortBy,
        order: 'desc',
        ...params
      })
      commit('SET_BREAKTHROUGH_LIST', data.items || [])
      return data
    } catch (error) {
      console.error('loadBreakthroughList error:', error)
      return { items: [], pagination: {} }
    }
  },

  // 加载统计信息
  async loadStats({ state, commit }) {
    try {
      const stats = await breakthroughApi.getStats(state.selectedDate)
      commit('SET_STATS', stats)
      return stats
    } catch (error) {
      console.error('loadStats error:', error)
      return null
    }
  },

  // 切换日期
  changeDate({ commit, dispatch }, date) {
    commit('SET_SELECTED_DATE', date)
    return dispatch('loadBreakthroughList')
  },

  // 切换排序
  changeSortBy({ commit, dispatch }, sortBy) {
    commit('SET_SORT_BY', sortBy)
    return dispatch('loadBreakthroughList')
  }
}

const getters = {
  hasData: state => state.breakthroughList.length > 0
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}
