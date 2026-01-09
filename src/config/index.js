/**
 * 全局配置
 */

// API基础URL
export const API_BASE_URL = process.env.VUE_APP_API_BASE_URL || '/api/v1'

// 分页配置
export const PAGE_SIZE = 20

// 日期格式
export const DATE_FORMAT = 'YYYY-MM-DD'

// 缓存key
export const CACHE_KEYS = {
  SELECTED_DATE: 'selected_date',
  SORT_TYPE: 'sort_type'
}

// 排序选项
export const SORT_OPTIONS = [
  { text: '成交额', value: 'amount' },
  { text: '涨跌幅', value: 'change_pct' },
  { text: '情感得分', value: 'sentiment' }
]
