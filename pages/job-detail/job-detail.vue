<template>
  <view class="page zb-page" v-if="job">
    <view class="head zb-hero">
      <view class="zb-hero__ring" />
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

    <view class="canvas zb-canvas">
      <view class="zb-card info">
        <view class="info__row"><text class="info__label">用工性质</text><text class="info__val">{{ job.jobNatureLabel || (job.jobNature === 2 ? '兼职' : '全职') }}</text></view>
        <view class="info__row"><text class="info__label">工作日期</text><text class="info__val">{{ date }}</text></view>
        <view class="info__row"><text class="info__label">工作时段</text><text class="info__val">{{ job.workTimeText }}</text></view>
        <view class="info__row"><text class="info__label">工作地址</text><text class="info__val">{{ job.addressText }}</text></view>
        <view class="info__row" v-if="job.remark"><text class="info__label">备注</text><text class="info__val">{{ job.remark }}</text></view>
        <view class="info__row"><text class="info__label">联系电话</text><text class="info__val">{{ job.contactPhoneMasked }}</text></view>
      </view>

      <view class="disclaimer zb-notice">
        免责声明：电话为发布者本人，平台仅提供信息撮合，不代招、不保证到岗，工资请与用工方自行结算。
      </view>
    </view>

    <view class="dock zb-dock">
      <view class="dock__report" hover-class="hover-dim" @click="openReport">
        <text>举报</text>
      </view>
      <button class="zb-btn zb-btn--primary dock__call" hover-class="hover-scale" @click="call">
        电话联系
      </button>
    </view>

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

.page { padding-bottom: calc(180rpx + @safe-bottom); }

/* 详情页有原生导航栏，Hero 顶部留白比自定义导航页小 */
.head { padding: @sp-6 @sp-5 @sp-9; }
.head__body { position: relative; z-index: 1; }
.head__type {
  color: @on-brand;
  font-size: @fs-sub;
  font-weight: @fw-bold;
}
.head__wage {
  display: block;
  margin-top: @sp-2;
  color: @surface;
  font-size: @fs-hero;
  font-weight: @fw-heavy;
}
.head__tags {
  display: flex;
  gap: @sp-2;
  margin-top: @sp-3;
}

.info { padding: @sp-2 @sp-4; }
.info__row {
  display: flex;
  padding: @sp-3 0;
  border-bottom: 1rpx solid @line;
  &:last-child { border-bottom: none; }
}
.info__label {
  width: 160rpx;
  font-size: @fs-body;
  color: @text-3;
  flex-shrink: 0;
}
.info__val {
  flex: 1;
  font-size: @fs-sub;
  font-weight: @fw-bold;
  color: @text;
  line-height: @lh-body;
}

.disclaimer { margin-top: @sp-3; }

.dock__report {
  flex-shrink: 0;
  min-height: @tap-min;
  padding: 0 @sp-3;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: @fs-body;
  color: @text-3;
}
.dock__call {
  flex: 1;
  height: @btn-h;
  font-size: @fs-title;
}

.sheet-title {
  display: block;
  text-align: center;
  font-size: @fs-title;
  font-weight: @fw-heavy;
  color: @text;
  margin-bottom: @sp-3;
}
.report-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: @tap-min;
  padding: @sp-3;
  border-radius: @r-md;
  background: @bg-soft;
  margin-bottom: @sp-2;
  font-size: @fs-sub;
  color: @text;
  border: 2rpx solid transparent;
  box-sizing: border-box;
}
.report-row--on {
  border-color: @brand;
  background: @brand-tint;
  font-weight: @fw-bold;
}
.report-check {
  color: @brand;
  font-weight: @fw-heavy;
}
.sheet-btn {
  margin-top: @sp-2;
  height: @btn-h;
  font-size: @fs-title;
}
</style>
