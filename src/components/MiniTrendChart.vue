<template>
  <div class="mini-trend-chart" ref="chartContainer" :style="containerStyle"></div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'MiniTrendChart',
  props: {
    // 趋势数据：收盘价数组
    data: {
      type: Array,
      default: () => []
    },
    // 图表宽度
    width: {
      type: [Number, String],
      default: 120
    },
    // 图表高度
    height: {
      type: [Number, String],
      default: 40
    }
  },
  data() {
    return {
      chart: null
    }
  },
  computed: {
    containerStyle() {
      // postcss-pxtorem rootValue 是 37.5，直接用 px 单位
      // postcss 会自动将 px 转换为 rem
      const w = typeof this.width === 'number' ? this.width + 'px' : this.width
      const h = typeof this.height === 'number' ? this.height + 'px' : this.height
      return {
        width: w,
        height: h,
        minWidth: w,
        minHeight: h
      }
    }
  },
  watch: {
    data: {
      handler() {
        this.$nextTick(() => {
          this.renderChart()
        })
      },
      deep: true
    }
  },
  mounted() {
    this.$nextTick(() => {
      setTimeout(() => {
        this.initChart()
      }, 100)
    })
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    initChart() {
      if (!this.$refs.chartContainer) return

      // 确保容器有尺寸
      const container = this.$refs.chartContainer
      if (container.offsetWidth === 0 || container.offsetHeight === 0) {
        setTimeout(() => this.initChart(), 100)
        return
      }

      this.chart = echarts.init(container)
      this.renderChart()

      // 监听窗口变化
      window.addEventListener('resize', this.handleResize)
    },

    handleResize() {
      if (this.chart) {
        this.chart.resize()
      }
    },

    renderChart() {
      if (!this.chart || !this.data || this.data.length === 0) return

      const data = this.data
      const firstValue = data[0]
      const lastValue = data[data.length - 1]

      // 判断涨跌颜色
      const isUp = lastValue >= firstValue
      const lineColor = isUp ? '#f56c6c' : '#67c23a'
      const areaColorStart = isUp ? 'rgba(245, 108, 108, 0.3)' : 'rgba(103, 194, 58, 0.3)'
      const areaColorEnd = isUp ? 'rgba(245, 108, 108, 0.05)' : 'rgba(103, 194, 58, 0.05)'

      const option = {
        animation: false,
        grid: {
          left: 0,
          right: 0,
          top: 0,
          bottom: 0
        },
        xAxis: {
          type: 'category',
          show: false,
          boundaryGap: false,
          data: data.map((_, i) => i)
        },
        yAxis: {
          type: 'value',
          show: false,
          min: 'dataMin',
          max: 'dataMax'
        },
        series: [{
          type: 'line',
          data: data,
          smooth: true,
          symbol: 'none',
          lineStyle: {
            width: 1.5,
            color: lineColor
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: areaColorStart },
                { offset: 1, color: areaColorEnd }
              ]
            }
          }
        }]
      }

      this.chart.setOption(option)
      this.chart.resize()
    }
  }
}
</script>

<style lang="scss" scoped>
.mini-trend-chart {
  display: block;
  overflow: hidden;
}
</style>
