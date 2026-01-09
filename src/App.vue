<template>
  <div id="app">
    <!-- 全局Loading动画 -->
    <transition name="fade">
      <div v-if="loading" class="global-loading">
        <div class="loading-content">
          <van-loading size="80px" color="#1989fa" vertical>
            <template #default>
              <span class="loading-text">加载中...</span>
            </template>
          </van-loading>
        </div>
      </div>
    </transition>

    <!-- 页面切换动画 -->
    <transition :name="transitionName" mode="out-in">
      <router-view />
    </transition>
  </div>
</template>

<script>
import visitorApi from '@/api/visitor'

export default {
  name: 'App',
  data() {
    return {
      transitionName: 'slide-left',
      loading: false,
      sessionId: ''
    }
  },
  created() {
    // 生成会话ID
    this.sessionId = this.getSessionId()
  },
  mounted() {
    // 记录首次访问
    this.trackVisit(this.$route.path)
  },
  watch: {
    $route(to, from) {
      // 根据路由层级决定动画方向
      const toDepth = to.path.split('/').length
      const fromDepth = from.path.split('/').length

      // 前进使用左滑,后退使用右滑
      this.transitionName = toDepth > fromDepth ? 'slide-left' : 'slide-right'

      // 显示loading
      this.loading = true

      // 模拟加载延迟,让动画更明显
      setTimeout(() => {
        this.loading = false
      }, 400)

      // 记录访问（统计页面除外）
      if (to.path !== '/stats') {
        this.trackVisit(to.path)
      }
    }
  },
  methods: {
    getSessionId() {
      let sid = localStorage.getItem('visitor_session_id')
      if (!sid) {
        sid = 'sid_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
        localStorage.setItem('visitor_session_id', sid)
      }
      return sid
    },
    trackVisit(path) {
      // 统计页面不记录
      if (path === '/stats') return

      visitorApi.track({
        path: path,
        session_id: this.sessionId
      }).catch(() => {
        // 静默失败，不影响用户体验
      })
    }
  }
}
</script>

<style lang="scss">
#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  position: relative;
  min-height: 100vh;
}

// 全局Loading样式
.global-loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.95);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;

  .loading-content {
    text-align: center;

    .loading-text {
      display: block;
      margin-top: 24px;
      font-size: 32px;
      color: #1989fa;
    }
  }
}

// Fade动画
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}

// 页面切换动画 - 左滑进入(前进)
.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.slide-left-enter {
  transform: translateX(100%);
  opacity: 0;
}

.slide-left-leave-to {
  transform: translateX(-30%);
  opacity: 0;
}

// 页面切换动画 - 右滑进入(后退)
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.slide-right-enter {
  transform: translateX(-30%);
  opacity: 0;
}

.slide-right-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

// Loading组件样式覆盖
::v-deep .van-loading {
  .van-loading__spinner {
    width: 80px !important;
    height: 80px !important;
  }

  .van-loading__text {
    font-size: 32px !important;
  }
}
</style>
