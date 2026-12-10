<template>
  <view class="page zb-page">
    <view class="hero zb-hero">
      <view class="zb-hero__ring" />
      <view class="zb-hero__body">
        <view class="hero__logo">直</view>
        <text class="zb-hero__title hero__title">欢迎使用直聘宝</text>
        <text class="zb-hero__sub hero__sub">选择你的身份，开始使用</text>
      </view>
    </view>

    <view class="canvas zb-canvas">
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

.hero { text-align: center; }

.hero__logo {
  width: 140rpx; height: 140rpx;
  margin: 0 auto @sp-3;
  border-radius: @r-xl;
  background: rgba(255, 255, 255, 0.92);
  color: @brand-dark;
  font-size: @fs-hero;
  font-weight: @fw-heavy;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 16rpx 40rpx rgba(10, 16, 40, 0.3);
}
.hero__title { margin-top: @sp-3; }
.hero__sub { margin-top: @sp-1; }

.role-card {
  display: flex;
  align-items: center;
  gap: @sp-3;
  min-height: @tap-min;
  padding: @sp-4;
  margin-bottom: @sp-3;
  border: 2rpx solid transparent;
  box-sizing: border-box;
}
.role-card--on {
  border-color: @brand;
  background: linear-gradient(135deg, @brand-tint 0%, @surface 70%);
  box-shadow: inset 4rpx 0 0 @brand, @shadow-card;
}
.role-card__ico {
  width: 92rpx; height: 92rpx;
  border-radius: @r-lg;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: @fs-h1;
  flex-shrink: 0;
}
.role-card__ico--worker { background: @brand-tint; }
.role-card__ico--boss { background: @accent-tint; }
.role-card__text { flex: 1; min-width: 0; }
.role-card__title { display: block; font-size: @fs-title; font-weight: @fw-heavy; color: @text; }
.role-card__desc { display: block; margin-top: @sp-1; font-size: @fs-body; color: @text-3; }
.role-card__check {
  width: 48rpx; height: 48rpx;
  border-radius: 50%;
  background: @grad-cta;
  color: @surface;
  font-size: @fs-body;
  font-weight: @fw-heavy;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: @shadow-brand;
  flex-shrink: 0;
}

.confirm {
  margin-top: @sp-3;
  height: @btn-h;
  font-size: @fs-title;
}
</style>
