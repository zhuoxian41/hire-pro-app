<template>
  <view class="page zb-page">
    <view class="hero zb-hero">
      <view class="zb-hero__ring" />
      <view class="zb-hero__body">
        <view class="hero__top">
          <view class="hero__text">
            <text class="zb-hero__title">我的发单</text>
            <text class="zb-hero__sub">管理已发布的用工需求</text>
          </view>
          <button class="zb-btn hero__btn" hover-class="hover-scale" @click="goPublish">＋ 发工单</button>
        </view>
      </view>
    </view>

    <view class="canvas zb-canvas">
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
        <view class="zb-empty__art">
          <view class="zb-empty__line" />
          <view class="zb-empty__line zb-empty__line--short" />
        </view>
        <text class="zb-empty__title">还没有发过工单</text>
        <text class="zb-empty__desc">发布后可在这里查看进度与数据</text>
        <button class="zb-btn zb-btn--primary empty-btn" hover-class="hover-scale" @click="goPublish">＋ 发第一单</button>
      </view>

      <view v-if="loading" class="zb-loading">
        <view class="zb-loading__dot" />
        <view class="zb-loading__dot" />
        <view class="zb-loading__dot" />
        <text>正在加载…</text>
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

.hero__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: @sp-3;
}
.hero__text { min-width: 0; }
.hero__btn {
  flex-shrink: 0;
  padding: 0 @sp-3;
  font-size: @fs-body;
  background: rgba(255, 255, 255, 0.92);
  color: @brand-dark;
  box-shadow: 0 8rpx 24rpx rgba(10, 16, 40, 0.24);
}

.job { padding: @sp-4; margin-bottom: @sp-3; }

.job__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: @sp-2;
}
.job__type {
  flex: 1;
  min-width: 0;
  font-size: @fs-sub;
  font-weight: @fw-heavy;
  color: @text;
  line-height: @lh-tight;
}
.job__status {
  flex-shrink: 0;
  font-size: @fs-caption;
  font-weight: @fw-bold;
  padding: 6rpx @sp-2;
  border-radius: @r-pill;
  background: @bg-soft;
  color: @text-3;
}
.job__status--0 { background: @warn-tint; color: @warn; }
.job__status--1 { background: @ok-tint; color: @ok; }
.job__status--2 { background: @bg-soft; color: @text-3; }
.job__status--3 { background: @danger-tint; color: @danger; }
.job__status--4 { background: @bg-soft; color: @text-3; }

.job__mid {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: @sp-2;
  margin-top: @sp-2;
}
.job__wage {
  font-size: @fs-wage;
  font-weight: @fw-heavy;
  color: @accent;
  font-variant-numeric: tabular-nums;
}
.job__date { font-size: @fs-body; color: @text-2; }

.job__addr {
  margin-top: @sp-1;
  font-size: @fs-body;
  color: @text-3;
}

.job__stats {
  display: flex;
  gap: @sp-2;
  margin-top: @sp-3;
  padding: @sp-3;
  border-radius: @r-md;
  background: @bg-soft;
}
.stat { flex: 1; text-align: center; }
.stat__num {
  display: block;
  font-size: @fs-title;
  font-weight: @fw-heavy;
  color: @text;
  font-variant-numeric: tabular-nums;
}
.stat__label { display: block; margin-top: 2rpx; font-size: @fs-caption; color: @text-3; }

.job__actions { display: flex; gap: @sp-2; margin-top: @sp-3; }
.act { flex: 1; font-size: @fs-body; }

.empty-btn {
  margin-top: @sp-4;
  padding: 0 @sp-7;
  font-size: @fs-sub;
}
</style>
