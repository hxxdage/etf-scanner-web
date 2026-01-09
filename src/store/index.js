/**
 * Vuex状态管理
 */
import Vue from 'vue'
import Vuex from 'vuex'
import breakthrough from './modules/breakthrough'
import etf from './modules/etf'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    breakthrough,
    etf
  },
  strict: process.env.NODE_ENV !== 'production'
})
