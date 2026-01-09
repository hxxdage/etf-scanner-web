/**
 * 格式化工具函数
 */
import dayjs from 'dayjs'

/**
 * 格式化金额
 * @param {Number} amount 金额
 * @param {Number} precision 小数位数
 * @returns {String}
 */
export function formatAmount(amount, precision = 2) {
  if (!amount) return '0.00'
  const billion = amount / 100000000
  if (billion >= 1) {
    return `${billion.toFixed(precision)}亿`
  }
  const million = amount / 10000
  return `${million.toFixed(precision)}万`
}

/**
 * 格式化百分比
 * @param {Number} value 数值
 * @param {Number} precision 小数位数
 * @returns {String}
 */
export function formatPercent(value, precision = 2) {
  if (!value && value !== 0) return '--'
  return `${value > 0 ? '+' : ''}${value.toFixed(precision)}%`
}

/**
 * 格式化日期
 * @param {String|Date} date 日期
 * @param {String} format 格式
 * @returns {String}
 */
export function formatDate(date, format = 'YYYY-MM-DD') {
  if (!date) return ''
  return dayjs(date).format(format)
}

/**
 * 格式化数字
 * @param {Number} value 数值
 * @param {Number} precision 小数位数
 * @returns {String}
 */
export function formatNumber(value, precision = 2) {
  if (!value && value !== 0) return '--'
  return Number(value).toFixed(precision)
}

/**
 * 获取涨跌颜色类名
 * @param {Number} value 数值
 * @returns {String}
 */
export function getPriceClass(value) {
  if (!value) return ''
  return value > 0 ? 'price-up' : value < 0 ? 'price-down' : ''
}

/**
 * 获取情感标签类型
 * @param {Number} score 情感得分 0-1
 * @returns {String}
 */
export function getSentimentType(score) {
  if (score >= 0.7) return 'success'
  if (score >= 0.5) return 'primary'
  if (score >= 0.3) return 'warning'
  return 'danger'
}

/**
 * 获取市场情绪文本
 * @param {Number} score 情感得分 0-1
 * @returns {String}
 */
export function getSentimentText(score) {
  if (score >= 0.7) return '乐观'
  if (score >= 0.5) return '平稳'
  if (score >= 0.3) return '谨慎'
  return '悲观'
}
