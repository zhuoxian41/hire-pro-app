<template>
  <view class="page">
    <view class="hero">
      <view class="hero__ring" />
      <view class="hero__body">
        <view class="hero__logo">直</view>
        <text class="hero__title">欢迎使用直聘宝</text>
        <text class="hero__sub">选择你的身份，开始使用</text>
      </view>
    </view>

    <view class="canvas">
      <view
        v-for="r in roles"
        :key="r.value"
        class="role-card zb-card zb-rise"
        :class="{ 'role-card--on': role === r.value }"
        hover-class="hover-scale"
        @click="role = r.value"
      >
        <view class="role-card__ico" :class="'role-card__ico--' + r.key">{{ r.icon }}</view>
        <view class="role-card__text">
          <text class="role-card__title">{{ r.title }}</text>
          <text class="role-card__desc">{{ r.desc }}</text>
        </view>
        <view class="role-card__check" v-if="role === r.value">✓</view>
      </view>

      <button class="zb-btn zb-btn--primary confirm" hover-class="hover-scale" :disabled="saving" @click="confirm">
        {{ saving ? '保存中…' : '进入直聘宝 →' }}
      </button>
    </view>
  </view>
</template>

<script>
var api = require('../../api/index.js')

module.exports = {
  data: function () {
    return {
      role: 0,
      saving: false,
      roles: [
        { value: 0, key: 'worker', icon: '👷', title: '我要找活', desc: '刷同城工单，直接打电话' },
        { value: 1, key: 'boss', icon: '📣', title: '我要招人', desc: '发工单秒上线，看推荐工人' }
      ]
    }
  },
  methods: {
    confirm: function () {
      var self = this
      self.saving = true
      api.updateProfile({ role: this.role }).then(function () {
        var user = uni.getStorageSync('zhibao-user') || {}
        user.role = self.role
        uni.setStorageSync('zhibao-user', user)
        uni.reLaunch({ url: '/pages/index/index' })
      }).catch(function () {
        self.saving = false
      })
    }
  }
}
</script>

<style lang="less" scoped>
@import '../../styles/theme.less';

.page { min-height: 100vh; }

.hero {
  position: relative;
  overflow: hidden;
  background: @grad-hero;
  padding: 150rpx 40rpx 110rpx;
  border-radius: 0 0 44rpx 44rpx;
  text-align: center;
}
.hero__ring {
  position: absolute;
  width: 460rpx; height: 460rpx;
  right: -160rpx; top: -180rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, transparent 68%);
}
.hero__logo {
  width: 140rpx; height: 140rpx;
  margin: 0 auto;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.92);
  color: @brand-dark;
  font-size: 68rpx;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 16rpx 40rpx rgba(10, 16, 40, 0.3);
}
.hero__title {
  display: block;
  margin-top: 28rpx;
  color: #fff;
  font-size: 42rpx;
  font-weight: 900;
  text-shadow: 0 4rpx 16rpx rgba(10, 16, 40, 0.3);
}
.hero__sub {
  display: block;
  margin-top: 12rpx;
  color: rgba(255, 255, 255, 0.82);
  font-size: 26rpx;
}

.canvas {
  margin: -70rpx 24rpx 0;
  position: relative;
  z-index: 2;
}

.role-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  border: 2rpx solid transparent;
}
.role-card--on {
  border-color: @brand;
  background: linear-gradient(135deg, @brand-tint 0%, #fff 70%);
  box-shadow: inset 4rpx 0 0 @brand, @shadow-card;
}
.role-card__ico {
  width: 92rpx; height: 92rpx;
  border-radius: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44rpx;
  box-shadow: inset 0 1rpx 0 rgba(255, 255, 255, 0.8);
}
.role-card__ico--worker { background: @brand-tint; box-shadow: inset 0 1rpx 0 rgba(255,255,255,0.8), 0 8rpx 20rpx rgba(47,107,255,0.15); }
.role-card__ico--boss { background: @accent-tint; box-shadow: inset 0 1rpx 0 rgba(255,255,255,0.8), 0 8rpx 20rpx rgba(255,106,43,0.15); }
.role-card__text { flex: 1; }
.role-card__title { display: block; font-size: 32rpx; font-weight: 800; color: @text; }
.role-card__desc { display: block; margin-top: 6rpx; font-size: 24rpx; color: @text-3; }
.role-card__check {
  width: 48rpx; height: 48rpx;
  border-radius: 50%;
  background: @grad-cta;
  color: #fff;
  font-size: 26rpx;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 20rpx rgba(47, 107, 255, 0.35);
}

.confirm {
  margin-top: 24rpx;
  height: 100rpx;
  font-size: 32rpx;
}
</style>
