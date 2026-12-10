<template>
  <view class="page">
    <!-- Hero -->
    <view class="hero">
      <view class="hero__ring hero__ring--outer" />
      <view class="hero__ring hero__ring--inner" />
      <view class="hero__body">
        <view class="hero__city" hover-class="hover-dim" @click="pickCity">
          <text class="hero__city-name">{{ cityName || '选择城市' }}</text>
          <text class="hero__city-ar">▾</text>
        </view>
        <text class="hero__title">今日工单 · 打开就刷</text>
        <text class="hero__sub">同城日结，合适直接打电话</text>
      </view>
    </view>

    <!-- 工种筛选 -->
    <view class="canvas">
      <scroll-view scroll-x class="type-bar">
        <view
          v-for="t in jobTypes"
          :key="t.code"
          class="type-chip"
          :class="{ 'type-chip--on': filter.jobType === t.code }"
          hover-class="hover-dim"
          @click="setType(t.code)"
        >
          {{ t.name }}
        </view>
      </scroll-view>

      <!-- 用工性质筛选 -->
      <scroll-view scroll-x class="type-bar type-bar--nature">
        <view
          v-for="n in natureOptions"
          :key="n.value"
          class="type-chip type-chip--nature"
          :class="{ 'type-chip--on': filter.jobNature === n.value }"
          hover-class="hover-dim"
          @click="setNature(n.value)"
        >
          {{ n.label }}
        </view>
      </scroll-view>

      <!-- 工单列表 -->
      <block v-if="jobs.length">
        <JobCard v-for="j in jobs" :key="j.id" :job="j" @click="goDetail(j)" />
      </block>
      <view v-else-if="!loading" class="zb-empty">
        <text class="zb-empty__ico">📭</text>
        <text class="zb-empty__text">当前城市暂无招募中工单</text>
      </view>

      <view v-if="loading" class="loading">加载中…</view>
      <view v-else-if="finished && jobs.length" class="loading">— 没有更多了 —</view>
    </view>
  </view>
</template>

<script>
var jobApi = require('../../api/job.js')
var api = require('../../api/index.js')

module.exports = {
  components: { JobCard: require('../../components/JobCard.vue').default },
  data: function () {
    return {
      cityName: '',
      jobTypes: [],
      jobs: [],
      filter: { jobType: '', cityCode: '', jobNature: null },
      natureOptions: [
        { value: null, label: '全部' },
        { value: 1, label: '全职' },
        { value: 2, label: '兼职' }
      ],
      pageNum: 1,
      pageSize: 20,
      total: 0,
      loading: false,
      finished: false
    }
  },
  onShow: function () {
    if (!this.cityName) {
      this.loadDict()
    }
  },
  onPullDownRefresh: function () {
    this.reload()
  },
  onReachBottom: function () {
    this.loadMore()
  },
  methods: {
    loadDict: function () {
      var self = this
      api.cities().then(function (cities) {
        if (cities.length) {
          self.filter.cityCode = cities[0].code
          self.cityName = cities[0].name
        }
        self.reload()
      }).catch(function () {})
      api.jobTypes().then(function (types) {
        self.jobTypes = types
      }).catch(function () {})
    },
    setType: function (code) {
      this.filter.jobType = this.filter.jobType === code ? '' : code
      this.reload()
    },
    setNature: function (value) {
      // 再次点击“全部”时回到 null（不传该筛选），空串会让后端 Integer 绑定失败
      this.filter.jobNature = this.filter.jobNature === value ? null : value
      this.reload()
    },
    pickCity: function () {
      var self = this
      api.cities().then(function (cities) {
        uni.showActionSheet({
          itemList: cities.map(function (c) { return c.name }),
          success: function (r) {
            self.filter.cityCode = cities[r.tapIndex].code
            self.cityName = cities[r.tapIndex].name
            self.reload()
          }
        })
      }).catch(function () {})
    },
    reload: function () {
      this.pageNum = 1
      this.finished = false
      this.jobs = []
      this.loadPage()
    },
    loadMore: function () {
      if (this.loading || this.finished) return
      this.pageNum += 1
      this.loadPage()
    },
    loadPage: function () {
      var self = this
      this.loading = true
      var params = Object.assign({}, this.filter, {
        pageNum: this.pageNum,
        pageSize: this.pageSize
      })
      jobApi.list(params).then(function (data) {
        self.jobs = self.pageNum === 1 ? data.list : self.jobs.concat(data.list)
        self.total = data.total
        self.finished = self.jobs.length >= data.total
        self.loading = false
      }).catch(function () {
        self.loading = false
      })
      uni.stopPullDownRefresh()
    },
    goDetail: function (job) {
      uni.navigateTo({ url: '/pages/job-detail/job-detail?id=' + job.id })
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../styles/theme.less';

.page { min-height: 100vh; padding-bottom: 40rpx; }

.hero {
  position: relative;
  overflow: hidden;
  background: @grad-hero;
  padding: 140rpx 40rpx 96rpx;
  border-radius: 0 0 44rpx 44rpx;
}

.hero__ring {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}
.hero__ring--outer {
  width: 480rpx; height: 480rpx;
  right: -160rpx; bottom: -180rpx;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, transparent 68%);
}
.hero__ring--inner {
  width: 300rpx; height: 300rpx;
  right: -80rpx; bottom: -110rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.22);
}

.hero__city {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
}
.hero__city-name { color: #fff; font-size: 28rpx; font-weight: 700; }
.hero__city-ar { color: rgba(255, 255, 255, 0.8); font-size: 22rpx; }

.hero__title {
  display: block;
  margin-top: 24rpx;
  color: #fff;
  font-size: 44rpx;
  font-weight: 900;
  letter-spacing: 1rpx;
  text-shadow: 0 4rpx 16rpx rgba(10, 16, 40, 0.3);
}
.hero__sub {
  display: block;
  margin-top: 10rpx;
  color: rgba(255, 255, 255, 0.82);
  font-size: 26rpx;
}

.canvas {
  margin: -56rpx 24rpx 0;
  position: relative;
  z-index: 2;
}

.type-bar { white-space: nowrap; margin-bottom: 20rpx; }
.type-chip {
  display: inline-block;
  padding: 14rpx 30rpx;
  margin-right: 14rpx;
  border-radius: 999rpx;
  background: #fff;
  font-size: 26rpx;
  font-weight: 600;
  color: @text-2;
  box-shadow: @shadow-soft;
}
.type-chip--on {
  background: @grad-cta;
  color: #fff;
  box-shadow: inset 0 2rpx 0 rgba(255, 255, 255, 0.3), 0 10rpx 24rpx rgba(47, 107, 255, 0.3);
}

.type-bar--nature { margin-bottom: 24rpx; }
.type-chip--nature {
  padding: 10rpx 26rpx;
  font-size: 24rpx;
  background: rgba(255, 255, 255, 0.82);
}

.loading {
  text-align: center;
  padding: 32rpx 0;
  font-size: 24rpx;
  color: @text-3;
}
</style>
