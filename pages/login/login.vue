<template>
  <view class="login-page">
    <view class="blob blob--1" />
    <view class="blob blob--2" />
    <view class="login-card zb-card zb-rise">
      <view class="logo">直</view>
      <text class="title">直聘宝</text>
      <text class="subtitle">同城日结工单 · 打开就刷</text>

      <button class="zb-btn zb-btn--primary wx-btn" hover-class="hover-scale" :disabled="loading" @click="wxLogin">
        {{ loading ? '登录中…' : '微信一键登录' }}
      </button>
      <text class="tip">登录即代表同意《用户协议》与《隐私政策》</text>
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
  padding: 48rpx;
  position: relative;
  overflow: hidden;
}

.blob {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}
.blob--1 {
  width: 500rpx; height: 500rpx;
  top: -160rpx; right: -140rpx;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, transparent 70%);
}
.blob--2 {
  width: 380rpx; height: 380rpx;
  bottom: -120rpx; left: -100rpx;
  background: radial-gradient(circle, rgba(157, 186, 255, 0.28) 0%, transparent 70%);
}

.login-card {
  width: 100%;
  padding: 72rpx 48rpx 56rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.logo {
  width: 128rpx; height: 128rpx;
  border-radius: 32rpx;
  background: @grad-cta;
  color: #fff;
  font-size: 64rpx;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 2rpx 0 rgba(255, 255, 255, 0.3), 0 16rpx 40rpx rgba(47, 107, 255, 0.4);
}

.title {
  margin-top: 28rpx;
  font-size: 40rpx;
  font-weight: 900;
  color: @text;
}

.subtitle {
  margin-top: 10rpx;
  font-size: 26rpx;
  color: @text-3;
}

.wx-btn {
  width: 100%;
  height: 100rpx;
  margin-top: 64rpx;
  font-size: 32rpx;
}

.tip {
  margin-top: 24rpx;
  font-size: 22rpx;
  color: @text-3;
}
</style>
