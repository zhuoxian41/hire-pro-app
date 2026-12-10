<template>
  <view class="login-page">
    <view class="login-card zb-card zb-rise">
      <view class="logo">直</view>
      <text class="title">直聘宝</text>
      <text class="subtitle">同城日结工单 · 打开就刷</text>

      <button class="zb-btn zb-btn--primary wx-btn" hover-class="hover-scale" :disabled="loading" @click="wxLogin">
        {{ loading ? '登录中…' : '微信一键登录' }}
      </button>
      <text class="tip zb-hint">登录即代表同意《用户协议》与《隐私政策》</text>
    </view>
  </view>
</template>

<script>
var api = require('../../api/index.js')

module.exports = {
  data: function () {
    return { loading: false }
  },
  methods: {
    wxLogin: function () {
      var self = this
      self.loading = true
      uni.login({
        provider: 'weixin',
        success: function (r) {
          api.wxLogin(r.code).then(function (data) {
            uni.setStorageSync('zhibao-token', data.token)
            uni.setStorageSync('zhibao-user', data.userInfo)
            self.loading = false
            // 未选过角色 → 角色选择；否则回首页
            if (!data.userInfo.role) {
              uni.reLaunch({ url: '/pages/role-select/role-select' })
            } else {
              // 项目未配置 tabBar，switchTab 会静默失败，必须用 reLaunch
              uni.reLaunch({ url: '/pages/index/index' })
            }
          }).catch(function () {
            self.loading = false
          })
        },
        fail: function () {
          self.loading = false
          uni.showToast({ title: '微信登录失败', icon: 'none' })
        }
      })
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../styles/theme.less';

.login-page {
  min-height: 100vh;
  background: @grad-hero;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: @sp-6;
  box-sizing: border-box;
}

.login-card {
  width: 100%;
  padding: @sp-9 @sp-5 @sp-7;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.logo {
  width: 128rpx; height: 128rpx;
  border-radius: @r-xl;
  background: @grad-cta;
  color: @surface;
  font-size: @fs-hero;
  font-weight: @fw-heavy;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 2rpx 0 rgba(255, 255, 255, 0.3), @shadow-brand;
}

.title {
  margin-top: @sp-4;
  font-size: @fs-h1;
  font-weight: @fw-heavy;
  color: @text;
}

.subtitle {
  margin-top: @sp-1;
  font-size: @fs-body;
  color: @text-3;
}

.wx-btn {
  width: 100%;
  height: @btn-h;
  margin-top: @sp-8;
  font-size: @fs-title;
}

.tip {
  margin-top: @sp-3;
  text-align: center;
}
</style>
