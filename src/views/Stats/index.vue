<template>
  <div class="stats-page">
    <!-- 导航栏 -->
    <van-nav-bar title="数据统计" left-arrow @click-left="goBack" fixed />

    <div class="page-content">
      <!-- Tab切换 -->
      <van-tabs v-model="activeTab" @change="onTabChange">
        <van-tab title="前端访客" name="visitor">
          <!-- 访客概览卡片 -->
          <div class="overview-section">
            <div class="stat-card primary">
              <div class="stat-title">今日访问</div>
              <div class="stat-value">{{ visitorOverview.today?.pv || 0 }}</div>
              <div class="stat-sub">独立访客: {{ visitorOverview.today?.uv || 0 }}</div>
            </div>
            <div class="stat-card">
              <div class="stat-title">昨日访问</div>
              <div class="stat-value">{{ visitorOverview.yesterday?.pv || 0 }}</div>
            </div>
            <div class="stat-card">
              <div class="stat-title">本周访问</div>
              <div class="stat-value">{{ visitorOverview.week?.pv || 0 }}</div>
              <div class="stat-sub">UV: {{ visitorOverview.week?.uv || 0 }}</div>
            </div>
            <div class="stat-card">
              <div class="stat-title">累计访问</div>
              <div class="stat-value">{{ visitorOverview.total?.pv || 0 }}</div>
              <div class="stat-sub">UV: {{ visitorOverview.total?.uv || 0 }}</div>
            </div>
          </div>

          <!-- 访客趋势图 -->
          <div class="chart-section">
            <div class="section-header">
              <span class="title">访问趋势</span>
              <div class="period-tabs">
                <span :class="{ active: visitorTrendDays === 7 }" @click="loadVisitorTrend(7)">7天</span>
                <span :class="{ active: visitorTrendDays === 30 }" @click="loadVisitorTrend(30)">30天</span>
              </div>
            </div>
            <div ref="visitorTrendChart" class="chart-container"></div>
          </div>

          <!-- 设备分布 -->
          <div class="chart-section">
            <div class="section-header">
              <span class="title">设备分布</span>
            </div>
            <div ref="deviceChart" class="chart-container-sm"></div>
          </div>

          <!-- 页面排行 -->
          <div class="list-section">
            <div class="section-header">
              <span class="title">页面排行</span>
            </div>
            <div class="page-list">
              <div v-for="(page, index) in pages" :key="page.path" class="page-item">
                <span class="rank">{{ index + 1 }}</span>
                <span class="path">{{ formatPath(page.path) }}</span>
                <span class="count">{{ page.pv }} 次</span>
              </div>
              <van-empty v-if="pages.length === 0" description="暂无数据" />
            </div>
          </div>

          <!-- 最近访问 -->
          <div class="list-section">
            <div class="section-header">
              <span class="title">最近访问</span>
            </div>
            <div class="recent-list">
              <div v-for="visit in recentVisits" :key="visit.id" class="visit-item">
                <div class="visit-info">
                  <span class="visit-path">{{ formatPath(visit.path) }}</span>
                  <span class="visit-device">{{ visit.device_type }} · {{ visit.browser }}</span>
                </div>
                <div class="visit-time">{{ formatTime(visit.visit_time) }}</div>
              </div>
              <van-empty v-if="recentVisits.length === 0" description="暂无访问记录" />
            </div>
          </div>
        </van-tab>

        <van-tab title="API统计" name="api">
          <!-- API概览卡片 -->
          <div class="overview-section">
            <div class="stat-card primary">
              <div class="stat-title">今日调用</div>
              <div class="stat-value">{{ apiOverview.today?.total || 0 }}</div>
              <div class="stat-sub">成功: {{ apiOverview.today?.success || 0 }}</div>
            </div>
            <div class="stat-card">
              <div class="stat-title">昨日调用</div>
              <div class="stat-value">{{ apiOverview.yesterday?.total || 0 }}</div>
            </div>
            <div class="stat-card">
              <div class="stat-title">本周调用</div>
              <div class="stat-value">{{ apiOverview.week?.total || 0 }}</div>
              <div class="stat-sub">IP: {{ apiOverview.week?.unique_ips || 0 }}</div>
            </div>
            <div class="stat-card">
              <div class="stat-title">平均响应</div>
              <div class="stat-value">{{ apiOverview.today?.avg_time || 0 }}<span class="unit">ms</span></div>
            </div>
          </div>

          <!-- API趋势图 -->
          <div class="chart-section">
            <div class="section-header">
              <span class="title">调用趋势</span>
              <div class="period-tabs">
                <span :class="{ active: apiTrendDays === 7 }" @click="loadApiTrend(7)">7天</span>
                <span :class="{ active: apiTrendDays === 30 }" @click="loadApiTrend(30)">30天</span>
              </div>
            </div>
            <div ref="apiTrendChart" class="chart-container"></div>
          </div>

          <!-- 响应时间分布 -->
          <div class="chart-section">
            <div class="section-header">
              <span class="title">响应时间分布</span>
            </div>
            <div ref="performanceChart" class="chart-container-sm"></div>
            <div class="performance-stats">
              <div class="perf-item">
                <span class="label">P50</span>
                <span class="value">{{ performance.p50 || 0 }}ms</span>
              </div>
              <div class="perf-item">
                <span class="label">P95</span>
                <span class="value">{{ performance.p95 || 0 }}ms</span>
              </div>
              <div class="perf-item">
                <span class="label">P99</span>
                <span class="value">{{ performance.p99 || 0 }}ms</span>
              </div>
              <div class="perf-item">
                <span class="label">最大</span>
                <span class="value">{{ performance.max || 0 }}ms</span>
              </div>
            </div>
          </div>

          <!-- 端点排行 -->
          <div class="list-section">
            <div class="section-header">
              <span class="title">端点排行</span>
            </div>
            <div class="endpoint-list">
              <div v-for="(ep, index) in endpoints" :key="ep.endpoint" class="endpoint-item">
                <span class="rank">{{ index + 1 }}</span>
                <div class="endpoint-info">
                  <span class="endpoint-name">{{ ep.endpoint }}</span>
                  <span class="endpoint-time">平均 {{ ep.avg_time }}ms</span>
                </div>
                <span class="count">{{ ep.count }} 次</span>
              </div>
              <van-empty v-if="endpoints.length === 0" description="暂无数据" />
            </div>
          </div>

          <!-- 最近调用 -->
          <div class="list-section">
            <div class="section-header">
              <span class="title">最近调用</span>
            </div>
            <div class="recent-list">
              <div v-for="call in recentCalls" :key="call.id" class="call-item">
                <div class="call-info">
                  <span class="call-endpoint">{{ call.endpoint }}</span>
                  <span class="call-meta">
                    <span :class="['status-code', call.status_code < 400 ? 'success' : 'error']">
                      {{ call.status_code }}
                    </span>
                    · {{ call.response_time }}ms
                  </span>
                </div>
                <div class="call-time">{{ formatTime(call.call_time) }}</div>
              </div>
              <van-empty v-if="recentCalls.length === 0" description="暂无调用记录" />
            </div>
          </div>
        </van-tab>
      </van-tabs>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import visitorApi from '@/api/visitor'
import apiStatsApi from '@/api/apiStats'

export default {
  name: 'StatsPage',
  data() {
    return {
      activeTab: 'visitor',
      // 访客数据
      visitorOverview: {},
      visitorTrendData: [],
      visitorTrendDays: 7,
      devices: {},
      pages: [],
      recentVisits: [],
      // API数据
      apiOverview: {},
      apiTrendData: [],
      apiTrendDays: 7,
      endpoints: [],
      recentCalls: [],
      performance: {},
      // 图表实例
      visitorTrendChart: null,
      deviceChart: null,
      apiTrendChart: null,
      performanceChart: null
    }
  },
  mounted() {
    this.loadVisitorData()
  },
  beforeDestroy() {
    this.disposeCharts()
  },
  methods: {
    goBack() {
      this.$router.back()
    },

    disposeCharts() {
      if (this.visitorTrendChart) this.visitorTrendChart.dispose()
      if (this.deviceChart) this.deviceChart.dispose()
      if (this.apiTrendChart) this.apiTrendChart.dispose()
      if (this.performanceChart) this.performanceChart.dispose()
    },

    onTabChange(name) {
      if (name === 'visitor' && !this.visitorOverview.today) {
        this.loadVisitorData()
      } else if (name === 'api' && !this.apiOverview.today) {
        this.loadApiData()
      }
      // 切换后重新渲染图表
      this.$nextTick(() => {
        if (name === 'visitor') {
          this.renderVisitorTrendChart()
          this.renderDeviceChart()
        } else {
          this.renderApiTrendChart()
          this.renderPerformanceChart()
        }
      })
    },

    // ========== 访客统计 ==========
    async loadVisitorData() {
      this.$toast.loading({ message: '加载中...', forbidClick: true })
      try {
        await Promise.all([
          this.loadVisitorOverview(),
          this.loadVisitorTrend(7),
          this.loadDevices(),
          this.loadPages(),
          this.loadRecentVisits()
        ])
      } finally {
        this.$toast.clear()
      }
    },

    async loadVisitorOverview() {
      try {
        this.visitorOverview = await visitorApi.getOverview()
      } catch (e) {
        console.error('加载访客概览失败:', e)
      }
    },

    async loadVisitorTrend(days) {
      this.visitorTrendDays = days
      try {
        this.visitorTrendData = await visitorApi.getTrend(days)
        this.$nextTick(() => this.renderVisitorTrendChart())
      } catch (e) {
        console.error('加载访客趋势失败:', e)
      }
    },

    async loadDevices() {
      try {
        this.devices = await visitorApi.getDeviceStats(30)
        this.$nextTick(() => this.renderDeviceChart())
      } catch (e) {
        console.error('加载设备统计失败:', e)
      }
    },

    async loadPages() {
      try {
        this.pages = await visitorApi.getPageStats(7)
      } catch (e) {
        console.error('加载页面统计失败:', e)
      }
    },

    async loadRecentVisits() {
      try {
        this.recentVisits = await visitorApi.getRecentVisits(20)
      } catch (e) {
        console.error('加载最近访问失败:', e)
      }
    },

    // ========== API统计 ==========
    async loadApiData() {
      this.$toast.loading({ message: '加载中...', forbidClick: true })
      try {
        await Promise.all([
          this.loadApiOverview(),
          this.loadApiTrend(7),
          this.loadEndpoints(),
          this.loadRecentCalls(),
          this.loadPerformance()
        ])
      } finally {
        this.$toast.clear()
      }
    },

    async loadApiOverview() {
      try {
        this.apiOverview = await apiStatsApi.getOverview()
      } catch (e) {
        console.error('加载API概览失败:', e)
      }
    },

    async loadApiTrend(days) {
      this.apiTrendDays = days
      try {
        this.apiTrendData = await apiStatsApi.getTrend(days)
        this.$nextTick(() => this.renderApiTrendChart())
      } catch (e) {
        console.error('加载API趋势失败:', e)
      }
    },

    async loadEndpoints() {
      try {
        this.endpoints = await apiStatsApi.getEndpointStats(7)
      } catch (e) {
        console.error('加载端点统计失败:', e)
      }
    },

    async loadRecentCalls() {
      try {
        this.recentCalls = await apiStatsApi.getRecentCalls(20)
      } catch (e) {
        console.error('加载最近调用失败:', e)
      }
    },

    async loadPerformance() {
      try {
        this.performance = await apiStatsApi.getPerformanceStats(7)
        this.$nextTick(() => this.renderPerformanceChart())
      } catch (e) {
        console.error('加载性能统计失败:', e)
      }
    },

    // ========== 图表渲染 ==========
    renderVisitorTrendChart() {
      if (!this.$refs.visitorTrendChart) return

      if (this.visitorTrendChart) this.visitorTrendChart.dispose()
      this.visitorTrendChart = echarts.init(this.$refs.visitorTrendChart)

      const dates = this.visitorTrendData.map(d => d.date.slice(5))
      const pvData = this.visitorTrendData.map(d => d.pv)
      const uvData = this.visitorTrendData.map(d => d.uv)

      const option = {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(50, 50, 50, 0.9)',
          borderColor: 'transparent',
          textStyle: { fontSize: 12, color: '#fff' }
        },
        legend: {
          data: ['PV', 'UV'],
          top: 5,
          textStyle: { fontSize: 12, color: '#666' }
        },
        grid: { left: 15, right: 15, bottom: 15, top: 50, containLabel: true },
        xAxis: {
          type: 'category',
          data: dates,
          boundaryGap: false,
          axisLine: { lineStyle: { color: '#e0e0e0' } },
          axisLabel: { fontSize: 11, color: '#999' },
          axisTick: { show: false }
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { fontSize: 11, color: '#999' }
        },
        series: [
          {
            name: 'PV',
            type: 'line',
            data: pvData,
            smooth: true,
            showSymbol: false,
            lineStyle: { width: 3, color: '#1989fa' },
            areaStyle: {
              color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [
                { offset: 0, color: 'rgba(25, 137, 250, 0.25)' },
                { offset: 1, color: 'rgba(25, 137, 250, 0.02)' }
              ]}
            }
          },
          {
            name: 'UV',
            type: 'line',
            data: uvData,
            smooth: true,
            showSymbol: false,
            lineStyle: { width: 3, color: '#07c160' },
            areaStyle: {
              color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [
                { offset: 0, color: 'rgba(7, 193, 96, 0.2)' },
                { offset: 1, color: 'rgba(7, 193, 96, 0.02)' }
              ]}
            }
          }
        ]
      }
      this.visitorTrendChart.setOption(option)
    },

    renderDeviceChart() {
      if (!this.$refs.deviceChart || !this.devices.devices) return

      if (this.deviceChart) this.deviceChart.dispose()
      this.deviceChart = echarts.init(this.$refs.deviceChart)

      const colorMap = { '移动端': '#1989fa', '桌面端': '#07c160', '平板': '#ff976a' }
      const chartData = this.devices.devices.map(d => {
        const name = this.translateDevice(d.name)
        return { name, value: d.value, itemStyle: { color: colorMap[name] || '#909399' } }
      })

      const option = {
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(50, 50, 50, 0.9)',
          borderColor: 'transparent',
          textStyle: { fontSize: 12, color: '#fff' },
          formatter: '{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          right: 20,
          top: 'center',
          textStyle: { fontSize: 13, color: '#666' }
        },
        series: [{
          type: 'pie',
          radius: ['45%', '75%'],
          center: ['35%', '50%'],
          label: {
            show: true,
            position: 'center',
            formatter: () => {
              const total = chartData.reduce((sum, item) => sum + item.value, 0)
              return `{total|${total}}\n{label|总访问}`
            },
            rich: {
              total: { fontSize: 24, fontWeight: 'bold', color: '#333' },
              label: { fontSize: 12, color: '#999', padding: [5, 0, 0, 0] }
            }
          },
          labelLine: { show: false },
          data: chartData
        }]
      }
      this.deviceChart.setOption(option)
    },

    renderApiTrendChart() {
      if (!this.$refs.apiTrendChart) return

      if (this.apiTrendChart) this.apiTrendChart.dispose()
      this.apiTrendChart = echarts.init(this.$refs.apiTrendChart)

      const dates = this.apiTrendData.map(d => d.date.slice(5))
      const totalData = this.apiTrendData.map(d => d.total)
      const successData = this.apiTrendData.map(d => d.success)
      const errorData = this.apiTrendData.map(d => d.error)

      const option = {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(50, 50, 50, 0.9)',
          borderColor: 'transparent',
          textStyle: { fontSize: 12, color: '#fff' }
        },
        legend: {
          data: ['总调用', '成功', '失败'],
          top: 5,
          textStyle: { fontSize: 12, color: '#666' }
        },
        grid: { left: 15, right: 15, bottom: 15, top: 50, containLabel: true },
        xAxis: {
          type: 'category',
          data: dates,
          boundaryGap: false,
          axisLine: { lineStyle: { color: '#e0e0e0' } },
          axisLabel: { fontSize: 11, color: '#999' },
          axisTick: { show: false }
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { fontSize: 11, color: '#999' }
        },
        series: [
          {
            name: '总调用',
            type: 'line',
            data: totalData,
            smooth: true,
            showSymbol: false,
            lineStyle: { width: 3, color: '#1989fa' },
            areaStyle: {
              color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [
                { offset: 0, color: 'rgba(25, 137, 250, 0.25)' },
                { offset: 1, color: 'rgba(25, 137, 250, 0.02)' }
              ]}
            }
          },
          {
            name: '成功',
            type: 'line',
            data: successData,
            smooth: true,
            showSymbol: false,
            lineStyle: { width: 2, color: '#07c160' }
          },
          {
            name: '失败',
            type: 'line',
            data: errorData,
            smooth: true,
            showSymbol: false,
            lineStyle: { width: 2, color: '#ee0a24' }
          }
        ]
      }
      this.apiTrendChart.setOption(option)
    },

    renderPerformanceChart() {
      if (!this.$refs.performanceChart || !this.performance.distribution) return

      if (this.performanceChart) this.performanceChart.dispose()
      this.performanceChart = echarts.init(this.$refs.performanceChart)

      const data = this.performance.distribution
      const colors = ['#07c160', '#1989fa', '#ff976a', '#ffcd3c', '#ee0a24', '#7232dd']

      const option = {
        tooltip: {
          trigger: 'item',
          backgroundColor: 'rgba(50, 50, 50, 0.9)',
          borderColor: 'transparent',
          textStyle: { fontSize: 12, color: '#fff' },
          formatter: '{b}: {c} 次 ({d}%)'
        },
        legend: {
          orient: 'horizontal',
          bottom: 10,
          textStyle: { fontSize: 11, color: '#666' },
          itemWidth: 10,
          itemHeight: 10
        },
        series: [{
          type: 'pie',
          radius: ['35%', '65%'],
          center: ['50%', '40%'],
          data: data.map((d, i) => ({
            name: d.range,
            value: d.count,
            itemStyle: { color: colors[i] }
          })),
          label: { show: false },
          labelLine: { show: false }
        }]
      }
      this.performanceChart.setOption(option)
    },

    // ========== 工具方法 ==========
    translateDevice(name) {
      const map = { 'mobile': '移动端', 'desktop': '桌面端', 'tablet': '平板' }
      return map[name] || name
    },

    formatPath(path) {
      if (!path) return '首页'
      // 精确匹配优先
      const exactMap = {
        '/': '首页',
        '/strategy': '策略选择',
        '/breakthrough': 'ETF突破'
      }
      if (exactMap[path]) return exactMap[path]

      // 前缀匹配（带参数的路由）
      if (path.startsWith('/detail/')) return 'ETF详情'
      if (path.startsWith('/stock/')) return '个股详情'

      return path
    },

    formatTime(time) {
      if (!time) return ''
      const date = new Date(time)
      const now = new Date()
      const diff = now - date
      const minutes = Math.floor(diff / 60000)
      if (minutes < 60) return minutes < 1 ? '刚刚' : `${minutes}分钟前`
      const hours = Math.floor(minutes / 60)
      if (hours < 24) return `${hours}小时前`
      return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
    }
  }
}
</script>

<style lang="scss" scoped>
.stats-page {
  min-height: 100vh;
  background: #f5f5f5;

  .page-content {
    padding-top: 120px;
  }

  .overview-section {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    padding: 20px;

    .stat-card {
      background: #fff;
      border-radius: 16px;
      padding: 24px;
      text-align: center;

      &.primary {
        background: linear-gradient(135deg, #1989fa 0%, #07c160 100%);
        color: #fff;

        .stat-title, .stat-sub {
          color: rgba(255, 255, 255, 0.9);
        }
      }

      .stat-title {
        font-size: 26px;
        color: #999;
        margin-bottom: 12px;
      }

      .stat-value {
        font-size: 48px;
        font-weight: bold;

        .unit {
          font-size: 24px;
          font-weight: normal;
          margin-left: 4px;
        }
      }

      .stat-sub {
        font-size: 22px;
        color: #999;
        margin-top: 8px;
      }
    }
  }

  .chart-section, .list-section {
    background: #fff;
    border-radius: 16px;
    padding: 24px;
    margin: 0 20px 20px;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .title {
      font-size: 32px;
      font-weight: bold;
      color: #333;
    }

    .period-tabs {
      display: flex;
      gap: 16px;

      span {
        font-size: 26px;
        color: #999;
        padding: 8px 16px;
        border-radius: 20px;

        &.active {
          color: #1989fa;
          background: rgba(25, 137, 250, 0.1);
        }
      }
    }
  }

  .chart-container {
    height: 400px;
  }

  .chart-container-sm {
    height: 300px;
  }

  .performance-stats {
    display: flex;
    justify-content: space-around;
    padding-top: 20px;
    border-top: 1px solid #f0f0f0;
    margin-top: 20px;

    .perf-item {
      text-align: center;

      .label {
        font-size: 22px;
        color: #999;
        display: block;
        margin-bottom: 8px;
      }

      .value {
        font-size: 28px;
        font-weight: bold;
        color: #333;
      }
    }
  }

  .page-list, .endpoint-list {
    .page-item, .endpoint-item {
      display: flex;
      align-items: center;
      padding: 20px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .rank {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: #f0f0f0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        color: #666;
        margin-right: 16px;
        flex-shrink: 0;
      }

      .path, .endpoint-info {
        flex: 1;
        min-width: 0;
      }

      .path {
        font-size: 28px;
        color: #333;
      }

      .endpoint-info {
        .endpoint-name {
          font-size: 26px;
          color: #333;
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .endpoint-time {
          font-size: 22px;
          color: #999;
        }
      }

      .count {
        font-size: 26px;
        color: #1989fa;
        font-weight: 500;
        flex-shrink: 0;
      }
    }
  }

  .recent-list {
    .visit-item, .call-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .visit-info, .call-info {
        flex: 1;
        min-width: 0;

        .visit-path, .call-endpoint {
          font-size: 28px;
          color: #333;
          display: block;
          margin-bottom: 6px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .visit-device, .call-meta {
          font-size: 22px;
          color: #999;
        }

        .status-code {
          font-weight: 500;

          &.success {
            color: #07c160;
          }

          &.error {
            color: #ee0a24;
          }
        }
      }

      .visit-time, .call-time {
        font-size: 24px;
        color: #999;
        flex-shrink: 0;
        margin-left: 16px;
      }
    }
  }
}

// Vant 组件覆盖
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

::v-deep .van-tabs {
  .van-tabs__wrap {
    height: 88px !important;
  }

  .van-tab {
    font-size: 30px !important;
    line-height: 88px !important;
  }

  .van-tabs__line {
    height: 6px !important;
    border-radius: 3px !important;
  }
}

::v-deep .van-empty__description {
  font-size: 28px !important;
}
</style>
