<template>
  <view class="page">
    <view class="head">
      <text class="head__title">我的发单</text>
      <button class="zb-btn zb-btn--primary head__btn" hover-class="hover-scale" @click="goPublish">＋ 发工单</button>
    </view>

    <view class="canvas">
      <block v-if="jobs.length">
        <view v-for="j in jobs" :key="j.id" class="job zb-card zb-rise">
          <view class="job__top">
            <text class="job__type">{{ j.jobTypeName }} · {{ j.jobNature === 2 ? '兼职' : '全职' }} · 招 {{ j.headcount }} 人</text>
            <text class="job__status" :class="'job__status--' + j.status">{{ statusText(j.status) }}</text>
          </view>
          <view class="job__mid">
            <text class="job__wage">{{ wage(j) }}</text>
            <text class="job__date">{{ date(j) }} {{ j.workTimeText }}</text>
          </view>
          <view class="job__addr">{{ j.addressText }}</view>
          <view class="job__stats">
            <view class="stat"><text class="stat__num">{{ j.viewCount }}</text><text class="stat__label">浏览</text></view>
            <view class="stat"><text class="stat__num">{{ j.contactCount }}</text><text class="stat__label">拨号</text></view>
            <view class="stat"><text class="stat__num">{{ j.feedbackOk }}</text><text class="stat__label">靠谱</text></view>
          </view>
          <view class="job__actions">
            <button v-if="j.status === 0 || j.status === 1" class="zb-btn zb-btn--ghost act" hover-class="hover-dim" @click="closeJob(j)">关闭</button>
            <button class="zb-btn zb-btn--ghost act" hover-class="hover-dim" @click="republish(j)">再发一单</button>
          </view>
        </view>
      </block>
      <view v-else-if="!loading" class="zb-empty">
        <text class="zb-empty__ico">📣</text>
        <text class="zb-empty__text">还没有发过工单</text>
        <button class="zb-btn zb-btn--primary empty-btn" hover-class="hover-scale" @click="goPublish">＋ 发第一单</button>
      </view>
    </view>
  </view>
</template>

<script>
var jobApi = require('../../api/job.js')
var fmt = require('../../utils/format.js')

module.exports = {
  data: function () {
    return { jobs: [], loading: false }
  },
  onShow: function () {
    this.load()
  },
  methods: {
    load: function () {
      var self = this
      self.loading = true
      jobApi.mine({ pageNum: 1, pageSize: 50 }).then(function (data) {
        self.jobs = data.list
        self.loading = false
      }).catch(function () {
        self.loading = false
      })
    },
    statusText: function (s) { return fmt.statusText(s) },
    wage: function (j) { return fmt.wageText(j.wageAmount, j.wageUnit) },
    date: function (j) { return fmt.formatDate(j.workDate) },
    goPublish: function () {
      uni.navigateTo({ url: '/pkg-boss/publish/publish' })
    },
    closeJob: function (job) {
      var self = this
      uni.showModal({
        title: '关闭工单',
        content: '关闭后工人将无法再看到该工单，确认关闭？',
        success: function (r) {
          if (r.confirm) {
            jobApi.close(job.id).then(function () {
              uni.showToast({ title: '已关闭', icon: 'success' })
              self.load()
            }).catch(function () {})
          }
        }
      })
    },
    republish: function (job) {
      var self = this
      jobApi.republish(job.id).then(function () {
        uni.showToast({ title: '已复制为新工单', icon: 'success' })
        self.load()
      }).catch(function () {})
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../styles/theme.less';

.page { min-height: 100vh; padding-bottom: 60rpx; }

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
}
.head__title { font-size: 40rpx; font-weight: 900; }
.head__btn { height: 72rpx; padding: 0 36rpx; font-size: 26rpx; }

.canvas { margin: 0 24rpx; }

.job { padding: 28rpx; margin-bottom: 20rpx; }
.job__top { display: flex; justify-content: space-between; align-items: center; }
.job__type { font-size: 30rpx; font-weight: 800; }
.job__status {
  font-size: 22rpx;
  font-weight: 700;
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  background: @bg-soft;
  color: @text-3;
}
.job__status--0 { background: @accent-tint; color: @accent; }
.job__status--1 { background: @brand-tint; color: @brand-dark; }

.job__mid {
  display: flex;
  align-items: baseline;
  gap: 20rpx;
  margin-top: 16rpx;
}
.job__wage { font-size: 36rpx; font-weight: 900; color: @accent; }
.job__date { font-size: 24rpx; color: @text-2; }

.job__addr {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: @text-3;
}

.job__stats {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
  padding: 20rpx;
  border-radius: 18rpx;
  background: @bg-soft;
}
.stat { flex: 1; text-align: center; }
.stat__num { display: block; font-size: 32rpx; font-weight: 900; color: @text; font-variant-numeric: tabular-nums; }
.stat__label { font-size: 22rpx; color: @text-3; }

.job__actions {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
}
.act { flex: 1; height: 72rpx; font-size: 26rpx; }

.empty-btn {
  margin-top: 32rpx;
  height: 88rpx;
  padding: 0 60rpx;
  font-size: 28rpx;
}
</style>
