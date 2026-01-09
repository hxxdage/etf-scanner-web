/**
 * 本地存储工具
 */

/**
 * 设置localStorage
 * @param {String} key 键
 * @param {*} value 值
 */
export function setStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('setStorage error:', e)
  }
}

/**
 * 获取localStorage
 * @param {String} key 键
 * @param {*} defaultValue 默认值
 * @returns {*}
 */
export function getStorage(key, defaultValue = null) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : defaultValue
  } catch (e) {
    console.error('getStorage error:', e)
    return defaultValue
  }
}

/**
 * 删除localStorage
 * @param {String} key 键
 */
export function removeStorage(key) {
  try {
    localStorage.removeItem(key)
  } catch (e) {
    console.error('removeStorage error:', e)
  }
}

/**
 * 清空localStorage
 */
export function clearStorage() {
  try {
    localStorage.clear()
  } catch (e) {
    console.error('clearStorage error:', e)
  }
}
