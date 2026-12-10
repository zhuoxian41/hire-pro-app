<template>
  <view class="page zb-page">
    <view class="zb-card form">
      <view class="form__item zb-field">
        <text class="form__label zb-field__label">真实姓名</text>
        <input class="form__input" v-model="realName" placeholder="与身份证一致" placeholder-class="ph" />
      </view>
      <view class="form__item zb-field">
        <text class="form__label zb-field__label">身份证号</text>
        <input class="form__input" v-model="idCard" placeholder="18 位身份证号" placeholder-class="ph" />
      </view>
      <text class="notice zb-notice">
        身份证信息仅用于实名校验，加密存储；完成实名后即可一键拨号联系用工方。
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

.page { padding: @sp-page; }

.form { padding: @sp-5 @sp-4; }

.form__input {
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

.ph { color: @text-3; }

.notice { margin-bottom: @sp-4; }

.submit {
  height: @btn-h;
  font-size: @fs-title;
}
</style>
