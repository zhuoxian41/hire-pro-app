<template>
  <view class="page zb-page">
    <view class="hero zb-hero">
      <view class="zb-hero__ring" />
      <view class="zb-hero__body">
        <view class="hero__city" hover-class="hover-dim" @click="pickCity">
          <text class="hero__city-name">{{ cityName || '选择城市' }}</text>
          <text class="hero__city-ar">▾</text>
        </view>
        <text class="zb-hero__title">今日工单 · 打开就刷</text>
        <text class="zb-hero__sub">同城日结，合适直接打电话</text>
      </view>
    </view>

    <view class="canvas zb-canvas">
      <view class="zb-chip-wrap">
        <scroll-view scroll-x class="zb-chip-bar">
          <view
            v-for="t in jobTypes"
            :key="t.code"
            class="zb-chip"
            :class="{ 'zb-chip--on': filter.jobType === t.code }"
            hover-class="hover-scale"
            @click="setType(t.code)"
          >{{ t.name }}</view>
        </scroll-view>
      </view>

      <view class="zb-chip-wrap zb-chip-wrap--nature">
        <scroll-view scroll-x class="zb-chip-bar">
          <view
            v-for="n in natureOptions"
            :key="n.label"
            class="zb-chip zb-chip--sm"
            :class="{ 'zb-chip--on': filter.jobNature === n.value }"
            hover-class="hover-scale"
            @click="setNature(n.value)"
          >{{ n.label }}</view>
        </scroll-view>
      </view>

      <view class="zb-section-title list-title">附近工单</view>

      <block v-if="jobs.length">
        <JobCard v-for="j in jobs" :key="j.id" :job="j" @click="goDetail(j)" />
      </block>
      <view v-else-if="!loading" class="zb-empty">
        <view class="zb-empty__art">
          <view class="zb-empty__line" />
          <view class="zb-empty__line zb-empty__line--short" />
        </view>
        <text class="zb-empty__title">{{ loadError ? '工单加载失败' : '当前城市暂无招募中工单' }}</text>
        <text class="zb-empty__desc">{{ loadError ? '下拉刷新重试，或确认后端 8090 已启动' : '换个城市，或稍后再来看看' }}</text>
      </view>

      <view v-if="loading" class="zb-loading">
        <view class="zb-loading__dot" />
        <view class="zb-loading__dot" />
        <view class="zb-loading__dot" />
        <text>正在加载工单…</text>
      </view>
      <view v-else-if="finished && jobs.length" class="zb-hint list-end">— 没有更多了 —</view>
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
      finished: false,
      loadError: false
    }
  },
  onShow: function () {
    // 首次进入：拉城市/工种字典（内部会触发一次列表加载）
    // 再次进入（从详情/发单页返回）：直接刷列表，避免看到旧数据
    if (!this.cityName) {
      this.loadDict()
    } else {
      this.reload()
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
      this.loadError = false
      var params = Object.assign({}, this.filter, {
        pageNum: this.pageNum,
        pageSize: this.pageSize
      })
      jobApi.list(params).then(function (data) {
        self.jobs = self.pageNum === 1 ? data.list : self.jobs.concat(data.list)
        self.total = data.total
        self.finished = self.jobs.length >= data.total
        self.loading = false
        uni.stopPullDownRefresh()
      }).catch(function () {
        self.loading = false
        self.loadError = true
        uni.stopPullDownRefresh()
      })
    },
    goDetail: function (job) {
      uni.navigateTo({ url: '/pages/job-detail/job-detail?id=' + job.id })
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../styles/theme.less';

.hero__city {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: @sp-1;
  min-height: @tap-min;
  padding: 0 @sp-3;
  margin-bottom: @sp-3;
  border-radius: @r-pill;
  background: rgba(255, 255, 255, 0.14);
}
.hero__city-name {
  color: @surface;
  font-size: @fs-sub;
  font-weight: @fw-bold;
}
.hero__city-ar {
  color: @on-brand;
  font-size: @fs-body;
}

.zb-chip-wrap--nature { margin-bottom: @sp-4; }
.list-title { margin-top: @sp-1; }
.list-end { text-align: center; padding: @sp-4 0; }
</style>
