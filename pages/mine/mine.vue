<template>
  <view class="page zb-page">
    <view class="hero zb-hero">
      <view class="zb-hero__ring" />
      <view class="zb-hero__body">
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

    <view class="canvas zb-canvas">
      <view class="zb-card menu zb-rise">
        <view class="menu__item zb-cell" hover-class="hover-highlight" @click="goRealname">
          <text class="menu__ico">🪪</text>
          <text class="menu__label">实名认证</text>
          <text class="menu__val">{{ user.realNameStatus === 1 ? '已认证' : '去认证' }}</text>
          <text class="menu__ar">›</text>
        </view>
        <view class="menu__item zb-cell" hover-class="hover-highlight" @click="goBoss">
          <text class="menu__ico">📣</text>
          <text class="menu__label">切换到老板端</text>
          <text class="menu__val">发工单 / 招人</text>
          <text class="menu__ar">›</text>
        </view>
        <view class="menu__item zb-cell" hover-class="hover-highlight" @click="showAgreement">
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

.hero__row { display: flex; align-items: center; gap: @sp-3; }
.hero__avatar {
  width: 120rpx; height: 120rpx;
  border-radius: @r-xl;
  background: rgba(255, 255, 255, 0.92);
  color: @brand-dark;
  font-size: @fs-h1;
  font-weight: @fw-heavy;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 32rpx rgba(10, 16, 40, 0.3);
  flex-shrink: 0;
}
.hero__info { min-width: 0; }
.hero__name {
  color: @surface;
  font-size: @fs-h2;
  font-weight: @fw-heavy;
}
.hero__badges { margin-top: @sp-2; }
.hero__badge {
  display: inline-block;
  padding: 6rpx @sp-2;
  border-radius: @r-pill;
  font-size: @fs-caption;
  font-weight: @fw-bold;
  color: @on-brand;
  background: rgba(255, 255, 255, 0.16);
}
.hero__badge--ok {
  color: @surface;
  background: @grad-ok;
}
.hero__sub {
  display: block;
  margin-top: @sp-3;
  color: @on-brand;
  font-size: @fs-body;
}

.menu { padding: @sp-1 @sp-4; }
.menu__ico {
  width: 64rpx; height: 64rpx;
  border-radius: @r-sm;
  background: @brand-tint;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: @fs-title;
  flex-shrink: 0;
}
.menu__label {
  flex: 1;
  font-size: @fs-sub;
  font-weight: @fw-bold;
  color: @text;
}
.menu__val { font-size: @fs-body; color: @text-3; }
.menu__ar { font-size: @fs-title; color: @text-3; font-weight: @fw-normal; }

.logout {
  width: 100%;
  height: @btn-h;
  margin-top: @sp-4;
  font-size: @fs-title;
}
</style>
