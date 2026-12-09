<template>
  <view class="page">
    <view class="form">
      <!-- 工种 -->
      <view class="sec-title">选择工种</view>
      <view class="type-grid">
        <view
          v-for="t in jobTypes"
          :key="t.code"
          class="type-cell"
          :class="{ 'type-cell--on': form.jobTypeCode === t.code }"
          hover-class="hover-dim"
          @click="form.jobTypeCode = t.code"
        >
          {{ t.name }}
        </view>
      </view>

      <!-- 人数 / 工价 -->
      <view class="row2">
        <view class="field">
          <text class="field__label">需求人数</text>
          <input class="field__input" type="number" v-model="form.headcount" placeholder="如 10" />
        </view>
        <view class="field">
          <text class="field__label">工价（元）</text>
          <view class="field__wage">
            <input class="field__input" type="digit" v-model="form.wageAmount" placeholder="如 260" />
            <view class="unit-switch">
              <text :class="{ on: form.wageUnit === 'DAY' }" @click="form.wageUnit = 'DAY'">天</text>
              <text :class="{ on: form.wageUnit === 'HOUR' }" @click="form.wageUnit = 'HOUR'">时</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 用工性质 / 结算方式 / 急招 -->
      <view class="row2">
        <view class="field">
          <text class="field__label">用工性质</text>
          <view class="seg">
            <text :class="{ on: form.jobNature === 1 }" @click="form.jobNature = 1">全职</text>
            <text :class="{ on: form.jobNature === 2 }" @click="form.jobNature = 2">兼职</text>
          </view>
        </view>
        <view class="field">
          <text class="field__label">结算方式</text>
          <view class="seg">
            <text :class="{ on: form.payType === 1 }" @click="form.payType = 1">日结</text>
            <text :class="{ on: form.payType === 2 }" @click="form.payType = 2">周结</text>
            <text :class="{ on: form.payType === 3 }" @click="form.payType = 3">其他</text>
          </view>
        </view>
      </view>
      <view class="field">
        <text class="field__label">急招</text>
        <view class="seg">
          <text :class="{ on: form.urgentFlag }" @click="form.urgentFlag = true">是</text>
          <text :class="{ on: !form.urgentFlag }" @click="form.urgentFlag = false">否</text>
        </view>
      </view>

      <!-- 日期 / 时段 -->
      <view class="row2">
        <view class="field">
          <text class="field__label">工作日期</text>
          <picker mode="date" :value="form.workDate" @change="form.workDate = $event.detail.value">
            <view class="field__input field__picker">{{ form.workDate || '选择日期' }}</view>
          </picker>
        </view>
        <view class="field">
          <text class="field__label">工作时段</text>
          <input class="field__input" v-model="form.workTimeText" placeholder="如 08:00-20:00" />
        </view>
      </view>

      <!-- 地址 -->
      <view class="field">
        <text class="field__label">工作地址</text>
        <view class="field__input field__picker" hover-class="hover-dim" @click="chooseLocation">
          {{ form.addressText || '📍 地图选点（自动带回经纬度）' }}
        </view>
      </view>

      <!-- 电话 / 备注 -->
      <view class="field">
        <text class="field__label">联系电话</text>
        <input class="field__input" type="number" v-model="form.contactPhone" placeholder="用工方联系电话" />
      </view>
      <view class="field">
        <text class="field__label">备注（选填）</text>
        <input class="field__input" v-model="form.remark" placeholder="年龄、性别、经验等要求" />
      </view>

      <button class="zb-btn zb-btn--primary submit" hover-class="hover-scale" :disabled="loading" @click="submit">
        {{ loading ? '发布中…' : '发布工单' }}
      </button>
      <text class="audit-tip">发布后{{ autoPass ? '自动上线' : '经平台审核后上线' }}，可在「我的发单」查看进度</text>
    </view>
  </view>
</template>

<script>
var jobApi = require('../../api/job.js')
var api = require('../../api/index.js')

module.exports = {
  data: function () {
    return {
      jobTypes: [],
      loading: false,
      form: {
        jobTypeCode: '', headcount: '', wageAmount: '',
        wageUnit: 'DAY', payType: 1, jobNature: 1, urgentFlag: false,
        workDate: '', workTimeText: '', addressText: '',
        lat: null, lng: null, contactPhone: '', remark: ''
      }
    }
  },
  computed: {
    autoPass: function () {
      // 由后端配置决定；前端仅展示提示文案
      return false
    }
  },
  onLoad: function () {
    var self = this
    api.jobTypes().then(function (types) { self.jobTypes = types }).catch(function () {})
    var user = uni.getStorageSync('zhibao-user') || {}
    if (user.phone) this.form.contactPhone = ''
    // 默认明天
    var d = new Date(Date.now() + 86400000)
    this.form.workDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
  },
  methods: {
    chooseLocation: function () {
      var self = this
      uni.chooseLocation({
        success: function (r) {
          self.form.addressText = r.address || r.name
          self.form.lat = r.latitude
          self.form.lng = r.longitude
        }
      })
    },
    submit: function () {
      var self = this
      var f = this.form
      if (!f.jobTypeCode) return this.tip('请选择工种')
      if (!f.headcount || !f.wageAmount) return this.tip('请填写人数与工价')
      if (!f.workTimeText) return this.tip('请填写工作时段')
      if (!f.addressText) return this.tip('请选择工作地址')
      if (!/^1\d{10}$/.test(f.contactPhone)) return this.tip('联系电话格式不正确')
      self.loading = true
      var payload = Object.assign({}, f, {
        headcount: parseInt(f.headcount, 10),
        wageAmount: parseFloat(f.wageAmount)
      })
      jobApi.create(payload).then(function () {
        uni.showToast({ title: '发布成功', icon: 'success' })
        setTimeout(function () { uni.navigateBack() }, 800)
      }).catch(function () {
        self.loading = false
      })
    },
    tip: function (msg) {
      uni.showToast({ title: msg, icon: 'none' })
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../styles/theme.less';

.page { padding: 24rpx; }

.form {
  background: #fff;
  border-radius: 32rpx;
  padding: 36rpx 32rpx;
  box-shadow: @shadow-card;
}

.sec-title {
  font-size: 28rpx;
  font-weight: 800;
  margin-bottom: 20rpx;
}

.type-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 32rpx;
}
.type-cell {
  padding: 16rpx 28rpx;
  border-radius: 16rpx;
  background: @bg-soft;
  border: 2rpx solid transparent;
  font-size: 26rpx;
  font-weight: 600;
  color: @text-2;
}
.type-cell--on {
  border-color: @brand;
  background: @brand-tint;
  color: @brand-dark;
  font-weight: 700;
}

.row2 {
  display: flex;
  gap: 20rpx;
  .field { flex: 1; }
}

.field { margin-bottom: 28rpx; }
.field__label {
  display: block;
  font-size: 26rpx;
  font-weight: 700;
  color: @text-2;
  margin-bottom: 12rpx;
}
.field__input {
  height: 92rpx;
  padding: 0 24rpx;
  border-radius: 18rpx;
  background: @bg-soft;
  border: 1rpx solid @line;
  font-size: 30rpx;
  box-sizing: border-box;
  line-height: 92rpx;
}
.field__picker { color: @text; }
.field__wage {
  position: relative;
  .unit-switch {
    position: absolute;
    right: 16rpx; top: 20rpx;
    display: flex;
    background: #fff;
    border-radius: 999rpx;
    padding: 6rpx;
    text { padding: 6rpx 20rpx; border-radius: 999rpx; font-size: 24rpx; color: @text-3; }
    .on { background: @grad-cta; color: #fff; font-weight: 700; }
  }
}

.seg {
  display: flex;
  background: @bg-soft;
  border-radius: 999rpx;
  padding: 8rpx;
  text { flex: 1; text-align: center; padding: 14rpx 0; border-radius: 999rpx; font-size: 26rpx; color: @text-2; }
  .on { background: @grad-cta; color: #fff; font-weight: 700; box-shadow: 0 6rpx 16rpx rgba(47,107,255,0.25); }
}

.submit {
  width: 100%;
  height: 100rpx;
  margin-top: 16rpx;
  font-size: 32rpx;
}

.audit-tip {
  display: block;
  text-align: center;
  margin-top: 20rpx;
  font-size: 22rpx;
  color: @text-3;
}
</style>
