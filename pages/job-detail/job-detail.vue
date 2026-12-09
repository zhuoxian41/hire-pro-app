<template>
  <view class="page" v-if="job">
    <!-- 状态带 -->
    <view class="head">
      <view class="head__ring" />
      <view class="head__body">
        <text class="head__type">{{ job.jobTypeName }}</text>
        <text class="head__wage">{{ wage }}</text>
        <view class="head__tags">
          <text v-if="job.urgentFlag" class="zb-tag zb-tag--urgent">急招</text>
          <text v-if="job.jobNature === 2" class="zb-tag zb-tag--parttime">兼职</text>
          <text v-else class="zb-tag zb-tag--fulltime">全职</text>
          <text v-if="job.payType === 1" class="zb-tag zb-tag--daily">日结</text>
          <text class="zb-tag zb-tag--daily">招 {{ job.headcount }} 人</text>
        </view>
      </view>
    </view>

    <!-- 信息卡 -->
    <view class="canvas">
      <view class="zb-card info">
        <view class="info__row"><text class="info__label">用工性质</text><text class="info__val">{{ job.jobNatureLabel || (job.jobNature === 2 ? '兼职' : '全职') }}</text></view>
        <view class="info__row"><text class="info__label">工作日期</text><text class="info__val">{{ date }}</text></view>
        <view class="info__row"><text class="info__label">工作时段</text><text class="info__val">{{ job.workTimeText }}</text></view>
        <view class="info__row"><text class="info__label">工作地址</text><text class="info__val">{{ job.addressText }}</text></view>
        <view class="info__row" v-if="job.remark"><text class="info__label">备注</text><text class="info__val">{{ job.remark }}</text></view>
        <view class="info__row"><text class="info__label">联系电话</text><text class="info__val">{{ job.contactPhoneMasked }}</text></view>
      </view>

      <view class="disclaimer">
        ⚠️ 免责声明：电话为发布者本人，平台仅提供信息撮合，不代招、不保证到岗，工资请与用工方自行结算。
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="dock">
      <view class="dock__report" hover-class="hover-dim" @click="openReport">
        <text>举报</text>
      </view>
      <button class="zb-btn zb-btn--primary dock__call" hover-class="hover-scale" @click="call">
        ☎️ 电话联系
      </button>
    </view>

    <!-- 举报弹层 -->
    <view v-if="reportVisible" class="zb-mask" @click.self="reportVisible = false">
      <view class="zb-sheet">
        <view class="zb-sheet__handle" />
        <text class="sheet-title">举报该工单</text>
        <view
          v-for="t in reportTypes"
          :key="t.value"
          class="report-row"
          :class="{ 'report-row--on': reportType === t.value }"
          hover-class="hover-dim"
          @click="reportType = t.value"
        >
          <text>{{ t.label }}</text>
          <text v-if="reportType === t.value" class="report-check">✓</text>
        </view>
        <button class="zb-btn zb-btn--primary sheet-btn" hover-class="hover-scale" @click="submitReport">提交举报</button>
      </view>
    </view>
  </view>
</template>

<script>
var jobApi = require('../../api/job.js')
var api = require('../../api/index.js')
var fmt = require('../../utils/format.js')
var phoneGuard = require('../../utils/phone-guard.js')

module.exports = {
  data: function () {
    return {
      id: 0,
      job: null,
      reportVisible: false,
      reportType: 1,
      reportTypes: [
        { value: 1, label: '假工价（与实际不符）' },
        { value: 2, label: '诈骗 / 收费套路' },
        { value: 3, label: '骚扰' },
        { value: 4, label: '其他问题' }
      ]
    }
  },
  computed: {
    wage: function () { return fmt.wageText(this.job && this.job.wageAmount, this.job && this.job.wageUnit) },
    date: function () { return fmt.formatDate(this.job && this.job.workDate) }
  },
  onLoad: function (query) {
    this.id = parseInt(query.id, 10)
    this.load()
  },
  methods: {
    load: function () {
      var self = this
      jobApi.detail(this.id).then(function (data) {
        self.job = data
      }).catch(function () {})
    },
    call: function () {
      var self = this
      phoneGuard.callJob(this.id, function () {
        self.load()
      })
    },
    openReport: function () {
      this.reportVisible = true
    },
    submitReport: function () {
      var self = this
      api.report({ jobId: this.id, reportType: this.reportType }).then(function () {
        uni.showToast({ title: '举报已提交，感谢反馈', icon: 'success' })
        self.reportVisible = false
      }).catch(function () {})
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../styles/theme.less';

.page { min-height: 100vh; padding-bottom: 180rpx; }

.head {
  position: relative;
  overflow: hidden;
  background: @grad-hero;
  padding: 60rpx 40rpx 90rpx;
  border-radius: 0 0 40rpx 40rpx;
}
.head__ring {
  position: absolute;
  width: 420rpx; height: 420rpx;
  right: -140rpx; top: -120rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, transparent 68%);
}
.head__type {
  color: rgba(255, 255, 255, 0.85);
  font-size: 28rpx;
  font-weight: 600;
}
.head__wage {
  display: block;
  margin-top: 12rpx;
  color: #fff;
  font-size: 64rpx;
  font-weight: 900;
  text-shadow: 0 6rpx 20rpx rgba(10, 16, 40, 0.35);
}
.head__tags {
  display: flex;
  gap: 12rpx;
  margin-top: 20rpx;
}

.canvas {
  margin: -60rpx 24rpx 0;
  position: relative;
  z-index: 2;
}

.info { padding: 16rpx 28rpx; }
.info__row {
  display: flex;
  padding: 24rpx 0;
  border-bottom: 1rpx solid @line;
  &:last-child { border-bottom: none; }
}
.info__label {
  width: 160rpx;
  font-size: 26rpx;
  color: @text-3;
  flex-shrink: 0;
}
.info__val {
  flex: 1;
  font-size: 28rpx;
  font-weight: 600;
  color: @text;
  line-height: 1.5;
}

.disclaimer {
  margin-top: 20rpx;
  padding: 24rpx;
  border-radius: 20rpx;
  background: rgba(255, 106, 43, 0.06);
  border: 1rpx solid rgba(255, 106, 43, 0.15);
  font-size: 22rpx;
  color: @text-2;
  line-height: 1.6;
}

.dock {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(16px);
  box-shadow: 0 -8rpx 32rpx rgba(20, 34, 78, 0.08);
}
.dock__report {
  flex-shrink: 0;
  padding: 20rpx 24rpx;
  font-size: 26rpx;
  color: @text-3;
}
.dock__call {
  flex: 1;
  height: 96rpx;
  font-size: 32rpx;
}

.sheet-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: 800;
  margin-bottom: 24rpx;
}

.report-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 26rpx;
  border-radius: 18rpx;
  background: @bg-soft;
  margin-bottom: 14rpx;
  font-size: 28rpx;
  color: @text;
  border: 2rpx solid transparent;
}
.report-row--on {
  border-color: @brand;
  background: @brand-tint;
  font-weight: 700;
}
.report-check {
  color: @brand;
  font-weight: 800;
}

.sheet-btn {
  margin-top: 16rpx;
  height: 92rpx;
  font-size: 30rpx;
}
</style>
