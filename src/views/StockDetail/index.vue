<template>
  <div class="stock-detail-page">
    <!-- 导航栏 -->
    <van-nav-bar
      :title="stockInfo ? stockInfo.stock_name : '个股详情'"
      left-arrow
      @click-left="goBack"
      fixed
      :z-index="100"
    />

    <div class="page-content">
      <!-- 价格信息 -->
      <div v-if="stockInfo" class="price-section">
        <div class="price-main">
          <div class="current-price">{{ latestPrice }}</div>
          <div :class="['price-change', priceClass]">
            {{ formatPercent(latestChange) }}
          </div>
        </div>
        <div class="price-info">
          <div class="info-item">
            <span class="label">股票代码</span>
            <span class="value">{{ stockInfo.stock_code }}</span>
          </div>
          <div class="info-item">
            <span class="label">市场</span>
            <span class="value">{{ stockInfo.market === 'SH' ? '上海' : '深圳' }}</span>
          </div>
          <div class="info-item">
            <span class="label">行业</span>
            <span class="value">{{ stockInfo.industry || '--' }}</span>
          </div>
        </div>
        <div class="sync-info" v-if="latestQuote">
          数据更新: {{ latestQuote.trade_date }}
        </div>
      </div>

      <!-- Tab切换 (内容较少，不使用sticky吸顶) -->
      <van-tabs v-model="activeTab" @change="onTabChange">
        <!-- 走势图Tab -->
        <van-tab title="走势">
          <div class="tab-content">
            <div ref="chart" class="k-chart"></div>
            <!-- 行情数据 -->
            <div v-if="latestQuote" class="quote-section">
              <div class="section-header">今日行情</div>
              <div class="data-grid">
                <div class="data-item">
                  <span class="data-label">开盘</span>
                  <span class="data-value">{{ latestQuote.open_price }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">最高</span>
                  <span class="data-value price-up">{{ latestQuote.high_price }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">最低</span>
                  <span class="data-value price-down">{{ latestQuote.low_price }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">成交额</span>
                  <span class="data-value">{{ formatAmount(latestQuote.amount) }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">换手率</span>
                  <span class="data-value">{{ latestQuote.turnover_rate ? latestQuote.turnover_rate.toFixed(2) + '%' : '--' }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">成交量</span>
                  <span class="data-value">{{ formatVolume(latestQuote.volume) }}</span>
                </div>
              </div>
            </div>
          </div>
        </van-tab>

        <!-- 融资融券Tab -->
        <van-tab title="融资融券">
          <div class="tab-content">
            <div v-if="marginData" class="margin-section">
              <div class="section-header">融资融券数据</div>
              <div class="data-grid">
                <div class="data-item">
                  <span class="data-label">融资余额</span>
                  <span class="data-value">{{ formatAmount(marginData.rz_balance) }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">融券余额</span>
                  <span class="data-value">{{ formatAmount(marginData.rq_balance) }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">融资买入</span>
                  <span class="data-value price-up">{{ formatAmount(marginData.rz_buy) }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">融券卖出</span>
                  <span class="data-value price-down">{{ formatAmount(marginData.rq_sell) }}</span>
                </div>
              </div>
            </div>
            <van-empty v-else description="暂无融资融券数据" />
          </div>
        </van-tab>
      </van-tabs>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { formatPercent, formatNumber, getPriceClass } from '@/utils/format'
import stockApi from '@/api/stock'

export default {
  name: 'StockDetailPage',
  data() {
    return {
      activeTab: 0,
      chart: null,
      stockInfo: null,
      quotes: [],
      marginData: null
    }
  },
  computed: {
    stockCode() {
      return this.$route.params.code
    },

    latestQuote() {
      return this.quotes.length > 0 ? this.quotes[this.quotes.length - 1] : null
    },

    latestPrice() {
      return this.latestQuote?.close_price || '--'
    },

    latestChange() {
      return this.latestQuote?.change_pct || 0
    },

    priceClass() {
      return getPriceClass(this.latestChange)
    }
  },
  async mounted() {
    // 进入页面时滚动到顶部（延迟确保页面渲染完成）
    this.$nextTick(() => {
      setTimeout(() => {
        window.scrollTo(0, 0)
        document.body.scrollTop = 0
        document.documentElement.scrollTop = 0
      }, 50)
    })
    await this.init()
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose()
    }
  },
  methods: {
    formatPercent,
    formatNumber,

    formatAmount(amount) {
      if (!amount) return '--'
      if (amount >= 100000000) {
        return (amount / 100000000).toFixed(2) + '亿'
      }
      if (amount >= 10000) {
        return (amount / 10000).toFixed(2) + '万'
      }
      return amount.toFixed(2)
    },

    formatVolume(volume) {
      if (!volume) return '--'
      if (volume >= 100000000) {
        return (volume / 100000000).toFixed(2) + '亿手'
      }
      if (volume >= 10000) {
        return (volume / 10000).toFixed(2) + '万手'
      }
      return volume + '手'
    },

    async init() {
      this.$toast.loading({ message: '加载中...', forbidClick: true })
      try {
        await this.loadStockInfo()
        await this.loadQuotes()
        this.loadMarginData()
        this.$nextTick(() => {
          this.initChart()
        })
      } finally {
        this.$toast.clear()
      }
    },

    async loadStockInfo() {
      try {
        const data = await stockApi.getInfo(this.stockCode)
        if (data) {
          this.stockInfo = data
        }
      } catch (e) {
        console.error('加载股票信息失败:', e)
        // 如果没有详情接口,使用基础信息
        this.stockInfo = {
          stock_code: this.stockCode,
          stock_name: '加载中...',
          market: this.stockCode.startsWith('6') ? 'SH' : 'SZ'
        }
      }
    },

    async loadQuotes() {
      try {
        const data = await stockApi.getQuotes(this.stockCode, { limit: 60 })
        if (data) {
          this.quotes = data || []
          // 更新股票名称
          if (this.quotes.length > 0 && this.quotes[0].stock_name) {
            this.stockInfo.stock_name = this.quotes[0].stock_name
          }
        }
      } catch (e) {
        console.error('加载行情失败:', e)
      }
    },

    async loadMarginData() {
      try {
        const data = await stockApi.getMargin(this.stockCode)
        if (data) {
          this.marginData = data
        }
      } catch (e) {
        console.error('加载融资融券失败:', e)
      }
    },

    goBack() {
      this.$router.back()
    },

    onTabChange() {
      // Safari兼容：切换tab时滚动到正确位置
      this.$nextTick(() => {
        window.scrollTo(0, window.scrollY)
      })
    },

    initChart() {
      if (!this.$refs.chart || this.quotes.length === 0) return

      this.chart = echarts.init(this.$refs.chart)

      const dates = this.quotes.map(q => q.trade_date)
      const prices = this.quotes.map(q => q.close_price)

      const option = {
        tooltip: {
          trigger: 'axis',
          formatter: (params) => {
            const data = params[0]
            return `${data.name}<br/>价格: ${data.value}`
          },
          textStyle: {
            fontSize: 24
          }
        },
        grid: {
          left: 10,
          right: 10,
          bottom: 10,
          top: 10,
          containLabel: false
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: dates,
          show: false
        },
        yAxis: {
          type: 'value',
          scale: true,
          show: false
        },
        series: [
          {
            type: 'line',
            data: prices,
            smooth: true,
            symbol: 'none',
            itemStyle: { color: '#1989fa' },
            lineStyle: { width: 2 },
            areaStyle: {
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: 'rgba(25, 137, 250, 0.3)' },
                  { offset: 1, color: 'rgba(25, 137, 250, 0.05)' }
                ]
              }
            }
          }
        ]
      }

      this.chart.setOption(option)
    }
  }
}
</script>

<style lang="scss" scoped>
.stock-detail-page {
  min-height: 100vh;
  background: #f5f5f5;

  .page-content {
    padding-top: 120px;
  }

  .price-section {
    background: #fff;
    padding: 30px 20px;

    .price-main {
      display: flex;
      align-items: baseline;
      margin-bottom: 24px;

      .current-price {
        font-size: 58px;
        font-weight: bold;
        color: #333;
        margin-right: 24px;
      }

      .price-change {
        font-size: 38px;
        font-weight: bold;

        &.price-up {
          color: #f56c6c;
        }

        &.price-down {
          color: #67c23a;
        }
      }
    }

    .price-info {
      display: flex;
      justify-content: space-between;

      .info-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .label {
          font-size: 26px;
          color: #999;
          margin-bottom: 8px;
        }

        .value {
          font-size: 30px;
          color: #333;
        }
      }
    }

    .sync-info {
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid #f0f0f0;
      font-size: 24px;
      color: #999;
      text-align: right;
    }
  }

  .tab-content {
    padding: 20px;
    background: #fff;
    min-height: 400px;

    .k-chart {
      width: 100%;
      height: 400px;
    }
  }

  .quote-section, .margin-section {
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #f0f0f0;

    .section-header {
      font-size: 28px;
      font-weight: bold;
      color: #333;
      margin-bottom: 16px;
      padding-left: 12px;
      border-left: 6px solid #1989fa;
    }

    .data-grid {
      display: flex;
      flex-wrap: wrap;
    }

    .data-item {
      width: 33.33%;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px 0;

      .data-label {
        font-size: 24px;
        color: #999;
        margin-bottom: 8px;
      }

      .data-value {
        font-size: 28px;
        color: #333;
        font-weight: 500;

        &.price-up {
          color: #f56c6c;
        }

        &.price-down {
          color: #67c23a;
        }
      }
    }
  }
}

// 覆盖Vant组件样式
::v-deep .van-nav-bar {
  height: 120px !important;
  line-height: 120px !important;

  .van-nav-bar__content {
    height: 120px !important;
  }

  .van-nav-bar__left {
    padding: 0 30px !important;
    min-width: 120px;
    height: 100%;
    display: flex;
    align-items: center;
  }

  .van-nav-bar__title {
    font-size: 40px !important;
  }

  .van-icon {
    font-size: 48px !important;
  }
}

::v-deep .van-tabs__wrap {
  height: 88px !important;
}

::v-deep .van-tab {
  font-size: 30px !important;
  line-height: 88px !important;
  flex: 1 !important;
}

::v-deep .van-tabs__line {
  background-color: #1989fa;
  height: 6px !important;
  width: 60px !important;
}

::v-deep .van-empty__description {
  font-size: 28px !important;
}
</style>
