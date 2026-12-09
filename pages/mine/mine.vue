<template>
  <view class="page">
    <!-- Hero -->
    <view class="hero">
      <view class="hero__ring" />
      <view class="hero__body">
        <view class="hero__row">
          <view class="hero__avatar">{{ avatarChar }}</view>
          <view class="hero__info">
            <text class="hero__name">{{ user.nickname || '工友' }}</text>
            <view class="hero__badges">
              <text class="hero__badge" :class="{ 'hero__badge--ok': user.realNameStatus === 1 }">
                {{ user.realNameStatus === 1 ? '✓ 已实名' : '未实名' }}
              </text>
            </view>
          </view>
        </view>
        <text class="hero__sub">同城日结 · 信用 {{ user.creditScore || 60 }} 分</text>
      </view>
    </view>

    <view class="canvas">
      <view class="zb-card menu zb-rise">
        <view class="menu__item" hover-class="hover-highlight" @click="goRealname">
          <text class="menu__ico">🪪</text>
          <text class="menu__label">实名认证</text>
          <text class="menu__val">{{ user.realNameStatus === 1 ? '已认证' : '去认证' }}</text>
          <text class="menu__ar">›</text>
        </view>
        <view class="menu__item" hover-class="hover-highlight" @click="goBoss">
          <text class="menu__ico">📣</text>
          <text class="menu__label">切换到老板端</text>
          <text class="menu__val">发工单 / 招人</text>
          <text class="menu__ar">›</text>
        </view>
        <view class="menu__item" hover-class="hover-highlight" @click="showAgreement">
          <text class="menu__ico">📄</text>
          <text class="menu__label">用户协议与免责声明</text>
          <text class="menu__ar">›</text>
        </view>
      </view>

      <button class="zb-btn zb-btn--danger logout" hover-class="hover-scale" @click="logout">退出登录</button>
    </view>
  </view>
</template>

<script>
var api = require('../../api/index.js')

module.exports = {
  data: function () {
    return { user: {} }
  },
  computed: {
    avatarChar: function () {
      return (this.user.nickname || '工').substring(0, 1)
    }
  },
  onShow: function () {
    this.load()
  },
  methods: {
    load: function () {
      var self = this
      api.info().then(function (data) {
        self.user = data
        uni.setStorageSync('zhibao-user', data)
      }).catch(function () {})
    },
    goRealname: function () {
      if (this.user.realNameStatus === 1) {
        uni.showToast({ title: '已完成实名认证', icon: 'none' })
        return
      }
      uni.navigateTo({ url: '/pages/realname/realname' })
    },
    goBoss: function () {
      uni.navigateTo({ url: '/pkg-boss/my-jobs/my-jobs' })
    },
    showAgreement: function () {
      uni.showModal({
        title: '免责声明',
        content: '平台仅提供信息撮合服务，不代招、不派遣、不经手工资；电话为发布者本人，请自行核实用工信息。',
        showCancel: false
      })
    },
    logout: function () {
      uni.removeStorageSync('zhibao-token')
      uni.removeStorageSync('zhibao-user')
      uni.reLaunch({ url: '/pages/login/login' })
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../styles/theme.less';

.page { min-height: 100vh; padding-bottom: 60rpx; }

.hero {
  position: relative;
  overflow: hidden;
  background: @grad-hero;
  padding: 150rpx 40rpx 90rpx;
  border-radius: 0 0 44rpx 44rpx;
}
.hero__ring {
  position: absolute;
  width: 460rpx; height: 460rpx;
  right: -160rpx; bottom: -200rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 68%);
}
.hero__row { display: flex; align-items: center; gap: 24rpx; }
.hero__avatar {
  width: 120rpx; height: 120rpx;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.92);
  color: @brand-dark;
  font-size: 52rpx;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 32rpx rgba(10, 16, 40, 0.3);
}
.hero__name {
  color: #fff;
  font-size: 38rpx;
  font-weight: 900;
  text-shadow: 0 4rpx 12rpx rgba(10, 16, 40, 0.3);
}
.hero__badges { margin-top: 12rpx; }
.hero__badge {
  display: inline-block;
  padding: 6rpx 20rpx;
  border-radius: 999rpx;
  font-size: 20rpx;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.85);
  background: rgba(255, 255, 255, 0.16);
}
.hero__badge--ok {
  color: #fff;
  background: linear-gradient(135deg, #34d399, #16a34a);
}
.hero__sub {
  display: block;
  margin-top: 24rpx;
  color: rgba(255, 255, 255, 0.8);
  font-size: 24rpx;
}

.canvas {
  margin: -56rpx 24rpx 0;
  position: relative;
  z-index: 2;
}

.menu { padding: 8rpx 28rpx; }
.menu__item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 32rpx 0;
  border-bottom: 1rpx solid @line;
  &:last-child { border-bottom: none; }
}
.menu__ico {
  width: 64rpx; height: 64rpx;
  border-radius: 18rpx;
  background: @brand-tint;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  box-shadow: inset 0 1rpx 0 rgba(255, 255, 255, 0.8), 0 6rpx 16rpx rgba(47, 107, 255, 0.12);
}
.menu__label {
  flex: 1;
  font-size: 30rpx;
  font-weight: 600;
  color: @text;
}
.menu__val { font-size: 24rpx; color: @text-3; }
.menu__ar { font-size: 32rpx; color: @text-3; font-weight: 300; }

.logout {
  width: 100%;
  height: 96rpx;
  margin-top: 32rpx;
  font-size: 30rpx;
}
</style>
