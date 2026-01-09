<template>
  <div class="detail-page">
    <!-- 导航栏 -->
    <van-nav-bar
      :title="etfInfo ? etfInfo.name : 'ETF详情'"
      left-arrow
      @click-left="goBack"
      fixed
      :z-index="100"
    />

    <div class="page-content">
      <!-- 价格信息 -->
      <div v-if="etfInfo" class="price-section">
        <div class="price-main">
          <div class="current-price">{{ latestPrice }}</div>
          <div :class="['price-change', priceClass]">
            {{ formatPercent(latestChange) }}
          </div>
        </div>
        <div class="price-info">
          <div class="info-item">
            <span class="label">ETF代码</span>
            <span class="value">{{ etfInfo.code }}</span>
          </div>
          <div class="info-item">
            <span class="label">市场</span>
            <span class="value">{{ etfInfo.market }}</span>
          </div>
          <div class="info-item">
            <span class="label">分类</span>
            <span class="value">{{ etfInfo.category }}</span>
          </div>
        </div>
        <div class="sync-info" v-if="etfInfo.latest_quote">
          数据更新: {{ etfInfo.latest_quote.trade_date }}
        </div>
      </div>

      <!-- Tab切换 (移除sticky避免内容少时遮挡) -->
      <van-tabs v-model="activeTab" @change="onTabChange">
        <!-- 走势图Tab -->
        <van-tab title="走势">
          <div class="tab-content">
            <div ref="chart" class="k-chart"></div>
            <!-- 技术指标 -->
            <div v-if="etfInfo && etfInfo.latest_quote" class="technical-section">
              <div class="section-header">技术指标</div>
              <div class="data-grid">
                <div class="data-item">
                  <span class="data-label">MA5</span>
                  <span class="data-value">{{ formatNumber(etfInfo.latest_quote.ma5) }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">MA10</span>
                  <span class="data-value">{{ formatNumber(etfInfo.latest_quote.ma10) }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">MA20</span>
                  <span class="data-value">{{ formatNumber(etfInfo.latest_quote.ma20) }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">MA60</span>
                  <span class="data-value">{{ formatNumber(etfInfo.latest_quote.ma60) }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">突破幅度</span>
                  <span :class="['data-value', priceClass]">{{ calculateBreakRatio() }}%</span>
                </div>
                <div class="data-item">
                  <span class="data-label">成交额</span>
                  <span class="data-value">{{ formatAmount(etfInfo.latest_quote.amount) }}</span>
                </div>
              </div>
            </div>
          </div>
        </van-tab>

        <!-- 成分股Tab -->
        <van-tab title="成分股">
          <div class="tab-content holdings-content">
            <div class="sort-bar">
              <span class="sort-label">排序:</span>
              <van-tag
                v-for="item in sortOptions"
                :key="item.value"
                :type="holdingsSort === item.value ? 'primary' : 'default'"
                size="medium"
                @click="holdingsSort = item.value"
              >
                {{ item.label }}
              </van-tag>
            </div>
            <div v-if="sortedHoldings.length > 0" class="holdings-list">
              <div
                v-for="(stock, index) in sortedHoldings"
                :key="stock.stock_code"
                class="holding-item"
                @click="goToStock(stock.stock_code)"
              >
                <!-- 左侧：序号+名称 -->
                <div class="holding-left">
                  <div class="holding-rank">{{ index + 1 }}</div>
                  <div class="holding-info">
                    <div class="holding-name">{{ stock.stock_name }}</div>
                    <div class="holding-code">{{ stock.stock_code }}</div>
                  </div>
                </div>
                <!-- 中间：趋势K线 -->
                <div class="holding-center">
                  <MiniTrendChart
                    v-if="stockTrendMap[stock.stock_code] && stockTrendMap[stock.stock_code].length > 0"
                    :data="stockTrendMap[stock.stock_code]"
                    :width="100"
                    :height="36"
                  />
                </div>
                <!-- 右侧：涨幅+成交额 -->
                <div class="holding-right">
                  <span :class="['quote-change', (stock.quote?.change_pct || 0) >= 0 ? 'price-up' : 'price-down']">
                    {{ (stock.quote?.change_pct || 0) >= 0 ? '+' : '' }}{{ (stock.quote?.change_pct || 0).toFixed(2) }}%
                  </span>
                  <span class="quote-amount">{{ formatAmount(stock.quote?.amount) }}</span>
                </div>
              </div>
            </div>
            <van-empty v-else description="暂无成分股数据" />
          </div>
        </van-tab>

        <!-- 财务数据Tab -->
        <van-tab title="财务">
          <div class="tab-content financial-content">
            <!-- 基金概况 -->
            <div class="section-block">
              <div class="section-header">基金概况</div>
              <div class="data-grid">
                <div class="data-item">
                  <span class="data-label">单位净值</span>
                  <span class="data-value">{{ etfInfo?.financial?.net_value || '--' }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">累计净值</span>
                  <span class="data-value">{{ etfInfo?.financial?.total_value || '--' }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">基金规模</span>
                  <span class="data-value">{{ formatScale(etfInfo?.financial?.scale) }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">管理费率</span>
                  <span class="data-value">{{ (etfInfo?.financial?.management_fee || 0.5) + '%' }}</span>
                </div>
              </div>
            </div>

            <!-- 行情数据 -->
            <div class="section-block" v-if="etfInfo?.latest_quote">
              <div class="section-header">行情数据</div>
              <div class="data-grid">
                <div class="data-item">
                  <span class="data-label">今日开盘</span>
                  <span class="data-value">{{ etfInfo.latest_quote.open_price || '--' }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">最高价</span>
                  <span class="data-value price-up">{{ etfInfo.latest_quote.high_price || '--' }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">最低价</span>
                  <span class="data-value price-down">{{ etfInfo.latest_quote.low_price || '--' }}</span>
                </div>
                <div class="data-item">
                  <span class="data-label">成交额</span>
                  <span class="data-value">{{ formatAmount(etfInfo.latest_quote.amount) }}</span>
                </div>
              </div>
            </div>

            <!-- 融资融券 -->
            <div class="section-block" v-if="marginData">
              <div class="section-header">融资融券</div>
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

            <van-empty v-if="!etfInfo?.financial && !etfInfo?.latest_quote" description="暂无财务数据" />
          </div>
        </van-tab>

        <!-- 新闻Tab -->
        <van-tab title="新闻">
          <div class="tab-content">
            <div v-if="sentiment" class="sentiment-bar">
              <span>市场情绪</span>
              <van-tag :type="getSentimentType(sentiment.avg_sentiment)" size="large">
                {{ getSentimentText(sentiment.avg_sentiment) }}
              </van-tag>
            </div>
            <div v-if="newsList.length > 0">
              <div
                v-for="item in newsList"
                :key="item.id"
                class="news-item"
                @click="openNews(item.url)"
              >
                <div class="news-title">{{ item.title }}</div>
                <div class="news-meta">
                  <span class="news-source">{{ item.source }}</span>
                  <span class="news-time">{{ formatTime(item.publish_time) }}</span>
                </div>
              </div>
            </div>
            <van-empty v-else description="暂无新闻" />
          </div>
        </van-tab>
      </van-tabs>
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import * as echarts from 'echarts'
import { formatPercent, formatNumber, getPriceClass, getSentimentType, getSentimentText } from '@/utils/format'
import etfApi from '@/api/etf'
import stockApi from '@/api/stock'
import MiniTrendChart from '@/components/MiniTrendChart.vue'

export default {
  name: 'DetailPage',
  components: {
    MiniTrendChart
  },
  data() {
    return {
      activeTab: 0,
      chart: null,
      holdings: [],
      holdingsSort: 'weight',
      marginData: null,
      stockTrendMap: {},  // 成分股趋势数据
      sortOptions: [
        { label: '权重', value: 'weight' },
        { label: '涨跌', value: 'change' },
        { label: '成交额', value: 'amount' }
      ]
    }
  },
  computed: {
    ...mapState('etf', ['currentEtf', 'quotes', 'news', 'sentiment']),

    etfCode() {
      return this.$route.params.code
    },

    etfInfo() {
      return this.currentEtf
    },

    latestPrice() {
      return this.etfInfo?.latest_quote?.close_price || '--'
    },

    latestChange() {
      return this.etfInfo?.latest_quote?.change_pct || 0
    },

    priceClass() {
      return getPriceClass(this.latestChange)
    },

    newsList() {
      return this.news || []
    },

    sortedHoldings() {
      if (!this.holdings.length) return []
      const list = [...this.holdings]
      switch (this.holdingsSort) {
        case 'weight':
          return list.sort((a, b) => (b.weight || 0) - (a.weight || 0))
        case 'change':
          return list.sort((a, b) => (b.quote?.change_pct || 0) - (a.quote?.change_pct || 0))
        case 'amount':
          return list.sort((a, b) => (b.quote?.amount || 0) - (a.quote?.amount || 0))
        default:
          return list
      }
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
    ...mapActions('etf', ['loadEtfInfo', 'loadQuotes', 'loadNews', 'loadSentiment']),

    formatPercent,
    formatNumber,
    getSentimentType,
    getSentimentText,

    formatScale(scale) {
      if (!scale) return '--'
      if (scale >= 100) {
        return (scale / 100).toFixed(2) + '百亿'
      }
      return scale.toFixed(2) + '亿'
    },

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

    formatTime(time) {
      if (!time) return ''
      const date = new Date(time)
      const now = new Date()
      const diff = now - date
      const hours = Math.floor(diff / (1000 * 60 * 60))
      if (hours < 24) {
        return hours < 1 ? '刚刚' : `${hours}小时前`
      }
      const days = Math.floor(hours / 24)
      if (days < 7) {
        return `${days}天前`
      }
      return `${date.getMonth() + 1}/${date.getDate()}`
    },

    openNews(url) {
      if (url) {
        window.open(url, '_blank')
      }
    },

    async init() {
      this.$toast.loading({ message: '加载中...', forbidClick: true })
      try {
        await this.loadEtfInfo(this.etfCode)
        await this.loadQuotes({ code: this.etfCode, limit: 60 })
        // 加载新闻和情感数据
        this.loadNews({ code: this.etfCode })
        this.loadSentiment(this.etfCode)
        // 加载成分股和融资融券数据
        this.loadHoldings()
        this.loadMarginData()
        this.$nextTick(() => {
          this.initChart()
        })
      } finally {
        this.$toast.clear()
      }
    },

    async loadHoldings() {
      try {
        const data = await etfApi.getHoldings(this.etfCode, 20)
        this.holdings = data || []
        // 加载成分股趋势数据
        await this.loadStockTrends()
      } catch (e) {
        console.error('加载成分股失败:', e)
      }
    },

    async loadStockTrends() {
      if (!this.holdings || this.holdings.length === 0) return

      try {
        const codes = this.holdings.map(item => item.stock_code)
        const result = await stockApi.getBatchTrend(codes, 30)
        this.stockTrendMap = result || {}
      } catch (e) {
        console.error('加载成分股趋势失败:', e)
      }
    },

    async loadMarginData() {
      try {
        const data = await etfApi.getMargin(this.etfCode)
        this.marginData = data
      } catch (e) {
        console.error('加载融资融券失败:', e)
      }
    },

    goToStock(stockCode) {
      this.$router.push(`/stock/${stockCode}`)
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
          show: false  // 隐藏X轴
        },
        yAxis: {
          type: 'value',
          scale: true,
          show: false  // 隐藏Y轴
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
    },

    calculateBreakRatio() {
      if (!this.etfInfo?.latest_quote) return 0
      const { close_price, ma60 } = this.etfInfo.latest_quote
      if (!close_price || !ma60) return 0
      return ((close_price - ma60) / ma60 * 100).toFixed(2)
    }
  }
}
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  background: #f5f5f5;

  .page-content {
    padding-top: 120px;  // 导航栏高度
    position: relative;
    z-index: 1;
  }

  .price-section {
    background: #fff;
    padding: 30px 20px;
    position: relative;
    z-index: 2;

    .price-main {
      display: flex;
      align-items: baseline;
      margin-bottom: 24px;  // 减小间距

      .current-price {
        font-size: 58px;  // 稍微减小
        font-weight: bold;
        color: #333;
        margin-right: 24px;  // 减小间距
      }

      .price-change {
        font-size: 38px;  // 稍微减小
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
          font-size: 26px;  // 稍微减小
          color: #999;
          margin-bottom: 8px;
        }

        .value {
          font-size: 30px;  // 稍微减小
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

  .chart-section {
    background: #fff;
    margin-top: 15px;
    padding: 20px 0;

    .section-title {
      font-size: 32px;
      font-weight: bold;
      color: #333;
      padding: 0 20px 15px;
      border-bottom: 1px solid #f0f0f0;
    }

    .k-chart {
      width: 100%;
      height: 400px;
      margin-top: 15px;
    }

    .technical-info {
      margin-top: 20px;
      border-top: 1px solid #f0f0f0;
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

    .technical-info {
      margin-top: 20px;
    }
  }

  // 走势Tab技术指标样式
  .technical-section {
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

  // 成分股样式
  .holdings-content {
    padding: 0;

    .sort-bar {
      display: flex;
      align-items: center;
      padding: 20px;
      background: #f9f9f9;
      gap: 16px;

      .sort-label {
        font-size: 26px;
        color: #666;
      }
    }

    .holdings-list {
      padding: 0 20px;
    }

    .holding-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 24px 0;
      border-bottom: 1px solid #f0f0f0;

      &:active {
        background: #f5f5f5;
      }

      // 左侧：序号+名称
      .holding-left {
        display: flex;
        align-items: center;
        // flex: 1;
        min-width: 0;

        .holding-rank {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #f0f0f0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          color: #666;
          margin-right: 12px;
          flex-shrink: 0;
        }

        .holding-info {
          min-width: 0;

          .holding-name {
            font-size: 28px;
            color: #333;
            margin-bottom: 4px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .holding-code {
            font-size: 22px;
            color: #999;
          }
        }
      }

      // 中间：趋势K线
      .holding-center {
        width: 100px;
        height: 36px;
        flex-shrink: 0;
        margin: 0 16px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      // 右侧：涨幅+成交额
      .holding-right {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        min-width: 90px;
        flex-shrink: 0;

        .quote-change {
          font-size: 28px;
          font-weight: 600;

          &.price-up {
            color: #f56c6c;
          }

          &.price-down {
            color: #67c23a;
          }
        }

        .quote-amount {
          font-size: 22px;
          color: #999;
          margin-top: 4px;
        }
      }
    }
  }

  // 财务专业版样式
  .financial-content {
    padding: 0;

    .section-block {
      padding: 24px 20px;
      border-bottom: 16px solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }
    }

    .section-header {
      font-size: 30px;
      font-weight: bold;
      color: #333;
      margin-bottom: 20px;
      padding-left: 12px;
      border-left: 6px solid #1989fa;
    }

    .data-grid {
      display: flex;
      flex-wrap: wrap;
    }

    .data-item {
      width: 50%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 0;
      border-bottom: 1px solid #f0f0f0;

      &.full-width {
        width: 100%;
      }

      .data-label {
        font-size: 28px;
        color: #666;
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

  .sentiment-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 8px;
    margin-bottom: 20px;

    span {
      font-size: 28px;
      color: #666;
    }
  }

  .news-item {
    padding: 24px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .news-title {
      font-size: 30px;
      color: #333;
      line-height: 1.5;
      margin-bottom: 12px;
    }

    .news-meta {
      display: flex;
      justify-content: space-between;
      font-size: 24px;
      color: #999;

      .news-source {
        color: #1989fa;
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

  .van-nav-bar__title {
    font-size: 40px !important;
  }

  .van-icon {
    font-size: 42px !important;
  }
}

::v-deep .van-cell {
  padding: 18px 20px !important;
}

::v-deep .van-cell__title {
  font-size: 30px !important;
}

::v-deep .van-cell__value {
  font-size: 30px !important;

  &.price-up {
    color: #f56c6c !important;
  }

  &.price-down {
    color: #67c23a !important;
  }
}

::v-deep .van-tabs__nav {
  background: #fff;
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

::v-deep .van-tag--large {
  font-size: 26px !important;
  padding: 8px 16px !important;
}

::v-deep .van-empty__description {
  font-size: 28px !important;
}
</style>
