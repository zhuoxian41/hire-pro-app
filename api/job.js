// 工单接口
var http = require('./request.js')

module.exports = {
  // 同城工单列表
  list: function (params) { return http.get('/api/v1/jobs', params) },
  // 工单详情
  detail: function (id) { return http.get('/api/v1/jobs/' + id) },
  // 发布工单
  create: function (data) { return http.post('/api/v1/jobs', data) },
  // 我的发单
  mine: function (params) { return http.get('/api/v1/jobs/mine', params) },
  // 关闭工单
  close: function (id) { return http.post('/api/v1/jobs/' + id + '/close') },
  // 再发一单
  republish: function (id) { return http.post('/api/v1/jobs/' + id + '/republish') },
  // 拨号（返回完整号码 + 剩余次数）
  contact: function (id) { return http.post('/api/v1/jobs/' + id + '/contact') },
  // 靠谱标记
  feedback: function (id, feedback) { return http.post('/api/v1/jobs/' + id + '/feedback', { feedback: feedback }) }
}
