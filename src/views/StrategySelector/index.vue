<template>
  <div class="strategy-selector-page">
    <!-- 导航栏 -->
    <van-nav-bar title="选股策略" fixed />

    <div class="page-content">
      <!-- 标题 -->
      <div class="page-header">
        <h1>选择策略</h1>
        <p>点击卡片进入对应策略</p>
      </div>

      <!-- 策略方块网格 -->
      <div class="strategy-grid">
        <!-- ETF 60日均线突破策略 - 可用 -->
        <div class="strategy-block active" @click="goToStrategy('breakthrough')">
          <div class="block-icon">
            <van-icon name="chart-trending-o" />
          </div>
          <div class="block-title">ETF突破</div>
          <div class="block-subtitle">60日均线</div>
          <div class="block-badge">
            <van-tag type="success" size="large">已上线</van-tag>
          </div>
        </div>

        <!-- 量价齐升 - 即将上线 -->
        <div class="strategy-block disabled">
          <div class="block-icon">
            <van-icon name="fire-o" />
          </div>
          <div class="block-title">量价齐升</div>
          <div class="block-subtitle">强势上涨</div>
          <div class="block-badge">
            <van-tag type="warning" size="large">即将上线</van-tag>
          </div>
        </div>

        <!-- 热点板块 - 即将上线 -->
        <div class="strategy-block disabled">
          <div class="block-icon">
            <van-icon name="hot-o" />
          </div>
          <div class="block-title">热点板块</div>
          <div class="block-subtitle">板块追踪</div>
          <div class="block-badge">
            <van-tag type="warning" size="large">即将上线</van-tag>
          </div>
        </div>

        <!-- 价值投资 - 规划中 -->
        <div class="strategy-block disabled">
          <div class="block-icon">
            <van-icon name="star-o" />
          </div>
          <div class="block-title">价值投资</div>
          <div class="block-subtitle">财务分析</div>
          <div class="block-badge">
            <van-tag type="default" size="large">规划中</van-tag>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部导航栏 -->
    <van-tabbar route fixed>
      <van-tabbar-item to="/strategy" icon="apps-o">策略</van-tabbar-item>
      <van-tabbar-item to="/breakthrough" icon="chart-trending-o">突破</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script>
export default {
  name: 'StrategySelectorPage',
  methods: {
    goToStrategy(type) {
      if (type === 'breakthrough') {
        this.$router.push('/breakthrough')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.strategy-selector-page {
  min-height: 100vh;
  background: #f0ebe5;  // 暖灰色背景
  padding-top: 120px;
  padding-bottom: 120px;

  .page-content {
    padding: 30px;
  }

  .page-header {
    text-align: center;
    padding: 30px 0 50px;

    h1 {
      font-size: 52px;
      font-weight: 600;
      color: #3d3a36;  // 暖色深灰
      margin-bottom: 16px;
    }

    p {
      font-size: 30px;
      color: #8a847c;  // 暖色中灰
    }
  }

  .strategy-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }

  .strategy-block {
    background: #faf9f7;  // 暖白色卡片
    border-radius: 20px;
    padding: 40px 20px 36px;
    text-align: center;
    box-shadow: 0 4px 16px rgba(60, 50, 40, 0.08);  // 暖色阴影
    border: 1px solid rgba(180, 170, 160, 0.15);
    position: relative;
    min-height: 380px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    transition: transform 0.2s, box-shadow 0.2s;

    &.active {
      cursor: pointer;
      background: #fffffe;

      &:active {
        transform: scale(0.97);
        box-shadow: 0 6px 20px rgba(60, 50, 40, 0.12);
      }

      .block-icon {
        color: #e67e22;  // 暖色主题色（橙色）
      }
    }

    &.disabled {
      opacity: 0.5;
      background: #f5f3f0;

      .block-icon {
        color: #c4bdb4;
      }
    }

    .block-icon {
      margin-bottom: 24px;
      font-size: 200px;
      line-height: 1;
    }

    .block-title {
      font-size: 40px;
      font-weight: 600;
      color: #3d3a36;
      margin-bottom: 10px;
    }

    .block-subtitle {
      font-size: 30px;
      color: #8a847c;
      margin-bottom: 24px;
    }

    .block-badge {
      margin-top: auto;
    }
  }
}

// Vant 组件覆盖
::v-deep .van-nav-bar {
  height: 110px !important;
  line-height: 110px !important;
  background: #faf9f7 !important;  // 暖白导航栏
  border-bottom: 1px solid #e8e4df;

  .van-nav-bar__content {
    height: 110px !important;
  }

  .van-nav-bar__title {
    font-size: 40px !important;
    font-weight: 600;
    color: #3d3a36;
  }
}

::v-deep .van-tag {
  padding: 8px 20px !important;
  font-size: 28px !important;
  border-radius: 16px;
}

::v-deep .van-tabbar {
  height: 110px !important;
  background: #faf9f7 !important;
  border-top: 1px solid #e8e4df;
}

::v-deep .van-tabbar-item {
  font-size: 26px !important;
}
</style>
