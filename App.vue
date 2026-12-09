<script>
import './styles/theme.less'
import './styles/base.less'
import './styles/interaction.less'

export default {
  onLaunch: function () {
    // 静默登录检查：无 token 时进入登录页（除白名单页面）
    var token = uni.getStorageSync('zhibao-token')
    if (!token) {
      var pages = getCurrentPages()
      var route = pages.length ? pages[pages.length - 1].route : ''
      var whitelist = ['pages/login/login', 'pages/index/index', 'pages/job-detail/job-detail']
      if (whitelist.indexOf(route) === -1) {
        uni.navigateTo({ url: '/pages/login/login' })
      }
    }
  }
}
</script>

<style>
page {
  background: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
  color: #1c2333;
}
</style>
