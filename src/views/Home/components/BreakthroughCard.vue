<template>
  <van-card class="breakthrough-card" @click="handleClick">
    <template #title>
      <div class="card-header">
        <span class="etf-name">{{ data.etf_name }}</span>
        <span class="etf-code">{{ data.etf_code }}</span>
      </div>
    </template>

    <template #desc>
      <div class="card-info">
        <!-- 价格信息 + 趋势图 -->
        <div class="info-row price-row">
          <div class="price-info">
            <span class="label">收盘价:</span>
            <span class="value">{{ data.close_price }}</span>
            <span :class="['change', priceClass]">
              {{ formatPercent(data.change_pct) }}
            </span>
          </div>
          <div class="trend-chart-wrapper" v-if="trendData && trendData.length > 0">
            <MiniTrendChart
              :data="trendData"
              width="100%"
              height="100%"
            />
          </div>
        </div>

        <!-- 成交信息 -->
        <div class="info-row">
          <span class="label">成交额:</span>
          <span class="value highlight">{{ formatAmount(data.amount) }}</span>
          <span class="label ml-10">量比:</span>
          <span class="value">{{ data.vol_ratio }}</span>
        </div>

        <!-- 市场情绪 -->
        <div class="info-row">
          <span class="label">市场情绪:</span>
          <van-tag v-if="data.news_sentiment" :type="sentimentType" size="medium">
            {{ sentimentText }}
          </van-tag>
          <span v-else class="value">--</span>
        </div>

        <!-- 突破日期 -->
        <div class="info-row">
          <span class="label">突破日期:</span>
          <span class="value">{{ data.breakthrough_date }}</span>
        </div>
      </div>
    </template>

    <template #footer>
      <van-icon name="arrow" />
    </template>
  </van-card>
</template>

<script>
import { formatAmount, formatPercent, getPriceClass, getSentimentType, getSentimentText } from '@/utils/format'
import MiniTrendChart from '@/components/MiniTrendChart.vue'

export default {
  name: 'BreakthroughCard',
  components: {
    MiniTrendChart
  },
  props: {
    data: {
      type: Object,
      required: true
    },
    trendData: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    priceClass() {
      return getPriceClass(this.data.change_pct)
    },
    sentimentType() {
      return getSentimentType(this.data.news_sentiment)
    },
    sentimentText() {
      return getSentimentText(this.data.news_sentiment)
    }
  },
  methods: {
    formatAmount,
    formatPercent,
    handleClick() {
      this.$emit('click', this.data)
    }
  }
}
</script>

<style lang="scss" scoped>
.breakthrough-card {
  margin: 15px 10px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  .card-header {
    display: flex;
    align-items: center;

    .etf-name {
      font-size: 38px;
      font-weight: bold;
      color: #333;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .etf-code {
      font-size: 32px;
      color: #999;
      margin-left: 10px;
      flex-shrink: 0;
    }
  }

  .card-info {
    .info-row {
      display: flex;
      align-items: center;
      margin-top: 14px;
      font-size: 32px;

      .label {
        color: #666;
        font-size: 32px;
        flex-shrink: 0;
      }

      .value {
        margin-left: 10px;
        color: #333;
        font-weight: 500;
        font-size: 34px;

        &.highlight {
          color: #1989fa;
          font-weight: bold;
        }
      }

      .change {
        margin-left: 16px;
        font-weight: bold;
        font-size: 36px;
        flex-shrink: 0;

        &.price-up {
          color: #f56c6c;
        }

        &.price-down {
          color: #67c23a;
        }
      }

      .ml-10 {
        margin-left: 24px;
      }
    }

    .price-row {
      justify-content: space-between;

      .price-info {
        display: flex;
        align-items: center;
        flex-shrink: 0;
        min-width: 0;
      }

      .trend-chart-wrapper {
        flex: 1;
        min-width: 150px;
        max-width: 220px;
        height: 60px;
        margin-left: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #fafafa;
        border-radius: 8px;
        padding: 4px;
        box-sizing: border-box;
        overflow: hidden;
        
        .mini-trend-chart {
          width: 100%;
          height: 100%;
        }
      }
    }
  }
}

// 覆盖Vant Card组件样式
::v-deep .van-card {
  padding: 18px !important;
}

::v-deep .van-card__title {
  font-size: 38px !important;
}

::v-deep .van-card__desc {
  font-size: 32px !important;
  margin-top: 14px !important;
}

::v-deep .van-card__footer {
  .van-icon {
    font-size: 34px !important;
  }
}

::v-deep .van-tag {
  font-size: 28px !important;
  padding: 5px 14px !important;
  margin-left: 10px !important;
}
</style>
