<script>
import './styles/theme.less'
import './styles/base.less'
import './styles/interaction.less'

export default {
  onLaunch: function () {
    // 首页工单列表 / 详情允许匿名浏览，不做全局跳转拦截。
    // 需要登录的操作（拨号、发单、我的）由 api/request.js 收到 40101 时引导登录。
  }
}
</script>

<style>
page {
  background: #f5f7fa;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
  color: #1c2333;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
}
</style>
