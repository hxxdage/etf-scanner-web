/**
 * 路由配置
 */
import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    redirect: '/strategy'
  },
  {
    path: '/strategy',
    name: 'StrategySelector',
    component: () => import('@/views/StrategySelector/index.vue'),
    meta: {
      title: '选股策略',
      keepAlive: true
    }
  },
  {
    path: '/breakthrough',
    name: 'Breakthrough',
    component: () => import('@/views/Home/index.vue'),
    meta: {
      title: 'ETF突破60日均线',
      keepAlive: true
    }
  },
  {
    path: '/detail/:code',
    name: 'Detail',
    component: () => import('@/views/Detail/index.vue'),
    meta: {
      title: 'ETF详情'
    }
  },
  {
    path: '/stock/:code',
    name: 'StockDetail',
    component: () => import('@/views/StockDetail/index.vue'),
    meta: {
      title: '个股详情'
    }
  },
  {
    path: '/stats',
    name: 'Stats',
    component: () => import('@/views/Stats/index.vue'),
    meta: {
      title: '访客统计'
    }
  }
]

const router = new VueRouter({
  mode: 'hash',
  base: process.env.BASE_URL,
  routes,
  // 路由切换时滚动到顶部
  scrollBehavior(to, from, savedPosition) {
    // 如果有保存的位置（比如后退），则恢复位置
    if (savedPosition) {
      return savedPosition
    }
    // 否则滚动到顶部
    return { x: 0, y: 0 }
  }
})

// 路由守卫 - 设置标题
router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title
  }
  next()
})

export default router
