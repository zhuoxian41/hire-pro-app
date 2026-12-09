<template>
  <view class="page">
    <view class="zb-card form">
      <view class="form__item">
        <text class="form__label">真实姓名</text>
        <input class="form__input" v-model="realName" placeholder="与身份证一致" placeholder-class="ph" />
      </view>
      <view class="form__item">
        <text class="form__label">身份证号</text>
        <input class="form__input" v-model="idCard" placeholder="18 位身份证号" placeholder-class="ph" />
      </view>
      <text class="notice">
        🔒 身份证信息仅用于实名校验，加密存储；完成实名后即可一键拨号联系用工方。
      </text>
      <button class="zb-btn zb-btn--primary submit" hover-class="hover-scale" :disabled="loading" @click="submit">
        {{ loading ? '提交中…' : '提交认证' }}
      </button>
    </view>
  </view>
</template>

<script>
var api = require('../../api/index.js')

module.exports = {
  data: function () {
    return { realName: '', idCard: '', loading: false }
  },
  methods: {
    submit: function () {
      var self = this
      if (!this.realName || !this.idCard) {
        uni.showToast({ title: '请填写完整信息', icon: 'none' })
        return
      }
      self.loading = true
      api.realname({ realName: this.realName, idCard: this.idCard }).then(function () {
        uni.showToast({ title: '实名成功', icon: 'success' })
        setTimeout(function () { uni.navigateBack() }, 800)
      }).catch(function () {
        self.loading = false
      })
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../styles/theme.less';

.page { padding: 24rpx; }

.form { padding: 40rpx 32rpx; }

.form__item {
  margin-bottom: 32rpx;
}

.form__label {
  display: block;
  font-size: 26rpx;
  font-weight: 700;
  color: @text-2;
  margin-bottom: 14rpx;
}

.form__input {
  height: 96rpx;
  padding: 0 28rpx;
  border-radius: 20rpx;
  background: @bg-soft;
  border: 1rpx solid @line;
  font-size: 30rpx;
}

.ph { color: @text-3; }

.notice {
  display: block;
  font-size: 22rpx;
  color: @text-3;
  line-height: 1.6;
  margin-bottom: 32rpx;
}

.submit {
  height: 96rpx;
  font-size: 32rpx;
}
</style>
