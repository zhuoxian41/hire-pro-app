<template>
  <view class="job-card zb-card zb-rise" :class="{ 'job-card--hover': hoverable }" hover-class="hover-scale" :hover-stay-time="80" @click="$emit('click', job)">
    <view class="job-card__top">
      <view class="job-card__type">
        <text class="job-card__type-ico">{{ typeIcon }}</text>
        <text class="job-card__type-name">{{ job.jobTypeName }}</text>
      </view>
      <view class="job-card__flags">
        <text v-if="job.urgentFlag" class="zb-tag zb-tag--urgent">急招</text>
        <text v-if="job.jobNature === 2" class="zb-tag zb-tag--parttime">兼职</text>
        <text v-else class="zb-tag zb-tag--fulltime">全职</text>
        <text v-if="job.payType === 1" class="zb-tag zb-tag--daily">日结</text>
      </view>
    </view>
    <view class="job-card__mid">
      <text class="job-card__wage">{{ wage }}</text>
      <text class="job-card__headcount">招 {{ job.headcount }} 人</text>
    </view>
    <view class="job-card__meta">
      <text class="job-card__meta-item">{{ date }}</text>
      <text class="job-card__meta-sep">·</text>
      <text class="job-card__meta-item">{{ job.workTimeText }}</text>
      <text v-if="distance" class="job-card__meta-sep">·</text>
      <text v-if="distance" class="job-card__meta-item job-card__meta-item--dist">{{ distance }}</text>
    </view>
    <view class="job-card__addr">
      <text>{{ job.addressText }}</text>
    </view>
  </view>
</template>

<script>
var fmt = require('../utils/format.js')

export default {
  name: 'JobCard',
  props: {
    job: { type: Object, required: true },
    hoverable: { type: Boolean, default: true }
  },
  computed: {
    wage: function () { return fmt.wageText(this.job.wageAmount, this.job.wageUnit) },
    date: function () { return fmt.formatDate(this.job.workDate) },
    distance: function () { return this.job.distanceKm ? fmt.distanceText(this.job.distanceKm) : '' },
    typeIcon: function () {
      var map = { warehouse: '📦', factory: '🏭', loading: '💪', catering: '🍜', exhibition: '🎪', other: '🔧' }
      return map[this.job.jobTypeCode] || '🔧'
    }
  }
}
</script>

<style lang="less" scoped>
@import '../styles/theme.less';

.job-card {
  padding: @sp-4;
  margin-bottom: @sp-3;
}

.job-card__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: @sp-2;
}

.job-card__type {
  display: flex;
  align-items: center;
  gap: @sp-2;
  min-width: 0;
}

.job-card__type-ico {
  width: 56rpx; height: 56rpx;
  border-radius: @r-sm;
  background: @brand-tint;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: @fs-sub;
  flex-shrink: 0;
}

.job-card__type-name {
  font-size: @fs-title;
  font-weight: @fw-heavy;
  color: @text;
}

.job-card__flags {
  display: flex;
  gap: @sp-1;
  flex-shrink: 0;
}

.job-card__mid {
  display: flex;
  align-items: baseline;
  gap: @sp-2;
  margin-top: @sp-2;
}

.job-card__wage {
  font-size: @fs-wage;
  font-weight: @fw-heavy;
  color: @accent;
  font-variant-numeric: tabular-nums;
}

.job-card__headcount {
  font-size: @fs-body;
  color: @text-3;
}

.job-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: @sp-1;
  margin-top: @sp-2;
}

.job-card__meta-item {
  font-size: @fs-body;
  color: @text-2;
}

.job-card__meta-sep {
  font-size: @fs-body;
  color: @text-3;
}

.job-card__meta-item--dist {
  color: @brand;
  font-weight: @fw-bold;
}

.job-card__addr {
  margin-top: @sp-1;
  padding-top: @sp-2;
  border-top: 1rpx solid @line;
  font-size: @fs-body;
  color: @text-3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
