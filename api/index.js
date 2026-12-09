// 认证 / 用户 / 举报 / 字典接口
var http = require('./request.js')

module.exports = {
  // 微信登录
  wxLogin: function (code) { return http.post('/api/v1/auth/wx-login', { code: code }) },
  // 实名认证
  realname: function (data) { return http.post('/api/v1/user/realname', data) },
  // 用户信息
  info: function () { return http.get('/api/v1/user/info') },
  // 更新找活偏好
  updateProfile: function (data) { return http.put('/api/v1/user/profile', data) },
  // 已开城城市
  cities: function () { return http.get('/api/v1/config/cities') },
  // 工种字典
  jobTypes: function () { return http.get('/api/v1/config/job-types') },
  // 提交举报
  report: function (data) { return http.post('/api/v1/reports', data) }
}
