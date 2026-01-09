<template>
  <div class="home-page">
    <!-- 导航栏 -->
    <van-nav-bar title="ETF突破60日均线" fixed />

    <!-- 日期选择器 -->
    <div class="date-selector">
      <van-cell
        :title="selectedDateText"
        is-link
        icon="calendar-o"
        @click="showDatePicker = true"
      />
    </div>

    <!-- 统计信息栏 -->
    <div v-if="stats" class="stats-bar">
      <div class="stat-item">
        <div class="stat-value">{{ stats.total_count }}</div>
        <div class="stat-label">突破数量</div>
      </div>
      <div class="stat-item">
        <div class="stat-value" :class="getPriceClass(stats.avg_change_pct)">
          {{ formatPercent(stats.avg_change_pct) }}
        </div>
        <div class="stat-label">平均涨幅</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">{{ stats.total_amount_billion }}亿</div>
        <div class="stat-label">总成交额</div>
      </div>
    </div>

    <!-- 排序栏 -->
    <div class="filter-bar">
      <van-dropdown-menu>
        <van-dropdown-item v-model="currentSortBy" :options="sortOptions" @change="onSortChange" />
      </van-dropdown-menu>
    </div>

    <!-- 突破列表 -->
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <BreakthroughCard
          v-for="item in breakthroughList"
          :key="item.etf_code"
          :data="item"
          :trend-data="trendDataMap[item.etf_code] || []"
          @click="goToDetail"
        />

        <van-empty v-if="!loading && breakthroughList.length === 0" description="暂无数据" />
      </van-list>
    </van-pull-refresh>

    <!-- 日期选择弹窗 -->
    <van-popup v-model="showDatePicker" position="bottom">
      <van-picker
        show-toolbar
        title="选择日期"
        :columns="availableDatesOptions"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>

    <!-- 底部导航栏 -->
    <van-tabbar route fixed>
      <van-tabbar-item to="/strategy" icon="apps-o">策略</van-tabbar-item>
      <van-tabbar-item to="/breakthrough" icon="chart-trending-o">突破</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import BreakthroughCard from './components/BreakthroughCard.vue'
import { SORT_OPTIONS } from '@/config'
import { formatPercent, getPriceClass } from '@/utils/format'
import etfApi from '@/api/etf'

export default {
  name: 'HomePage',
  components: {
    BreakthroughCard
  },
  data() {
    return {
      refreshing: false,
      loading: false,
      finished: true,
      showDatePicker: false,
      currentSortBy: 'amount',
      sortOptions: SORT_OPTIONS,
      trendDataMap: {}  // 存储趋势数据
    }
  },
  computed: {
    ...mapState('breakthrough', ['selectedDate', 'availableDates', 'sortBy', 'breakthroughList', 'stats']),

    selectedDateText() {
      return this.selectedDate || '选择日期'
    },

    availableDatesOptions() {
      return this.availableDates.map(date => ({
        text: date,
        value: date
      }))
    }
  },
  async created() {
    this.currentSortBy = this.sortBy
    await this.init()
  },
  methods: {
    ...mapActions('breakthrough', ['loadAvailableDates', 'loadBreakthroughList', 'loadStats', 'changeDate', 'changeSortBy']),

    formatPercent,
    getPriceClass,

    async init() {
      this.loading = true
      try {
        await this.loadAvailableDates()
        await this.loadBreakthroughList()
        await this.loadStats()
        // 加载趋势数据
        await this.loadTrendData()
      } finally {
        this.loading = false
      }
    },

    async loadTrendData() {
      if (!this.breakthroughList || this.breakthroughList.length === 0) return

      try {
        const codes = this.breakthroughList.map(item => item.etf_code)
        const result = await etfApi.getBatchTrend(codes, 30)
        this.trendDataMap = result || {}
      } catch (e) {
        console.error('加载趋势数据失败:', e)
      }
    },

    async onRefresh() {
      await this.init()
      this.refreshing = false
      this.$toast.success('刷新成功')
    },

    onLoad() {
      // 简单实现,实际可以分页加载
      this.finished = true
    },

    async onDateConfirm(value) {
      this.showDatePicker = false
      if (value.value !== this.selectedDate) {
        this.loading = true
        await this.changeDate(value.value)
        await this.loadStats()
        await this.loadTrendData()
        this.loading = false
      }
    },

    async onSortChange(value) {
      this.loading = true
      await this.changeSortBy(value)
      this.loading = false
    },

    goToDetail(item) {
      this.$router.push({
        name: 'Detail',
        params: { code: item.etf_code }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding-top: 120px;  // 导航栏高度
  padding-bottom: 120px;  // 底部导航栏留空间

  .date-selector {
    background: #fff;
  }

  .stats-bar {
    display: flex;
    padding: 20px 15px;  // 减小padding避免溢出
    background: #fff;
    margin-top: 20px;

    .stat-item {
      flex: 1;
      text-align: center;

      .stat-value {
        font-size: 38px;  // 稍微减小避免换行
        font-weight: bold;
        color: #333;
        margin-bottom: 8px;

        &.price-up {
          color: #f56c6c;
        }

        &.price-down {
          color: #67c23a;
        }
      }

      .stat-label {
        font-size: 28px;  // 稍微减小
        color: #999;
      }
    }
  }

  .filter-bar {
    margin-top: 20px;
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
    font-weight: bold;
  }
}

::v-deep .van-dropdown-menu__title {
  line-height: 96px !important;
}
</style>
