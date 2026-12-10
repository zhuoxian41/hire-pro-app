<template>
  <view class="page zb-page">
    <view class="form zb-card">
      <view class="zb-section-title">选择工种</view>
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

      <view class="row2">
        <view class="field zb-field">
          <text class="field__label zb-field__label">需求人数</text>
          <input class="field__input" type="number" v-model="form.headcount" placeholder="如 10" />
        </view>
        <view class="field zb-field">
          <text class="field__label zb-field__label">工价（元）</text>
          <view class="field__wage">
            <input class="field__input" type="digit" v-model="form.wageAmount" placeholder="如 260" />
            <view class="unit-switch">
              <text :class="{ on: form.wageUnit === 'DAY' }" @click="form.wageUnit = 'DAY'">天</text>
              <text :class="{ on: form.wageUnit === 'HOUR' }" @click="form.wageUnit = 'HOUR'">时</text>
            </view>
          </view>
        </view>
      </view>

      <view class="row2">
        <view class="field zb-field">
          <text class="field__label zb-field__label">用工性质</text>
          <view class="seg">
            <text :class="{ on: form.jobNature === 1 }" @click="form.jobNature = 1">全职</text>
            <text :class="{ on: form.jobNature === 2 }" @click="form.jobNature = 2">兼职</text>
          </view>
        </view>
        <view class="field zb-field">
          <text class="field__label zb-field__label">结算方式</text>
          <view class="seg">
            <text :class="{ on: form.payType === 1 }" @click="form.payType = 1">日结</text>
            <text :class="{ on: form.payType === 2 }" @click="form.payType = 2">周结</text>
            <text :class="{ on: form.payType === 3 }" @click="form.payType = 3">其他</text>
          </view>
        </view>
      </view>
      <view class="field zb-field">
        <text class="field__label zb-field__label">急招</text>
        <view class="seg">
          <text :class="{ on: form.urgentFlag }" @click="form.urgentFlag = true">是</text>
          <text :class="{ on: !form.urgentFlag }" @click="form.urgentFlag = false">否</text>
        </view>
      </view>

      <view class="row2">
        <view class="field zb-field">
          <text class="field__label zb-field__label">工作日期</text>
          <picker mode="date" :value="form.workDate" @change="form.workDate = $event.detail.value">
            <view class="field__input field__picker">{{ form.workDate || '选择日期' }}</view>
          </picker>
        </view>
        <view class="field zb-field">
          <text class="field__label zb-field__label">工作时段</text>
          <input class="field__input" v-model="form.workTimeText" placeholder="如 08:00-20:00" />
        </view>
      </view>

      <view class="field zb-field">
        <text class="field__label zb-field__label">工作地址</text>
        <view class="field__input field__picker" hover-class="hover-dim" @click="chooseLocation">
          {{ form.addressText || '地图选点（自动带回经纬度）' }}
        </view>
      </view>

      <view class="field zb-field">
        <text class="field__label zb-field__label">联系电话</text>
        <input class="field__input" type="number" v-model="form.contactPhone" placeholder="用工方联系电话" />
      </view>
      <view class="field zb-field">
        <text class="field__label zb-field__label">备注（选填）</text>
        <input class="field__input" v-model="form.remark" placeholder="年龄、性别、经验等要求" />
      </view>

      <button class="zb-btn zb-btn--primary submit" hover-class="hover-scale" :disabled="loading" @click="submit">
        {{ loading ? '发布中…' : '发布工单' }}
      </button>
      <text class="audit-tip zb-hint">发布后{{ autoPass ? '自动上线' : '经平台审核后上线' }}，可在「我的发单」查看进度</text>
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

.page { padding: @sp-page; }

.form { padding: @sp-5 @sp-4; }

.type-grid {
  display: flex;
  flex-wrap: wrap;
  gap: @sp-2;
  margin-bottom: @sp-4;
}
.type-cell {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: @tap-min;
  padding: 0 @sp-4;
  border-radius: @r-sm;
  background: @bg-soft;
  border: 2rpx solid transparent;
  font-size: @fs-body;
  font-weight: @fw-bold;
  color: @text-2;
  box-sizing: border-box;
}
.type-cell--on {
  border-color: @brand;
  background: @brand-tint;
  color: @brand-dark;
}

.row2 {
  display: flex;
  gap: @sp-3;
  .field { flex: 1; min-width: 0; }
}

.field__input {
  height: @field-h;
  padding: 0 @sp-3;
  border-radius: @r-md;
  background: @bg-soft;
  border: 1rpx solid @line;
  font-size: @fs-sub;
  color: @text;
  box-sizing: border-box;
  line-height: @field-h;
}
.field__picker { color: @text; }
.field__wage {
  position: relative;
  .unit-switch {
    position: absolute;
    right: @sp-2; top: @sp-2;
    display: flex;
    background: @surface;
    border-radius: @r-pill;
    padding: 6rpx;
    text { min-height: 56rpx; padding: 0 @sp-2; border-radius: @r-pill; font-size: @fs-body; color: @text-3; display: flex; align-items: center; }
    .on { background: @grad-cta; color: @surface; font-weight: @fw-bold; }
  }
}

.seg {
  display: flex;
  background: @bg-soft;
  border-radius: @r-pill;
  padding: 6rpx;
  text {
    flex: 1;
    min-height: @btn-h-sm;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    border-radius: @r-pill;
    font-size: @fs-body;
    color: @text-2;
  }
  .on { background: @grad-cta; color: @surface; font-weight: @fw-bold; box-shadow: @shadow-brand; }
}

.submit {
  width: 100%;
  height: @btn-h;
  margin-top: @sp-2;
  font-size: @fs-title;
}

.audit-tip {
  display: block;
  text-align: center;
  margin-top: @sp-3;
}
</style>
