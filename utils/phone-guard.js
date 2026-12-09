// 拨号统一链路：接口校验（实名/限次）→ makePhoneCall
var jobApi = require('../api/job.js')

function callJob(jobId, onSuccess) {
  uni.showLoading({ title: '获取号码中' })
  jobApi.contact(jobId).then(function (data) {
    uni.hideLoading()
    uni.makePhoneCall({
      phoneNumber: data.contactPhone,
      fail: function () {}
    })
    if (typeof onSuccess === 'function') {
      onSuccess(data)
    }
  }).catch(function (err) {
    uni.hideLoading()
    // 实名拦截 → 引导去实名
    if (err && err.code === 40001) {
      uni.showModal({
        title: '需要实名认证',
        content: '为保障用工安全，拨号前请先完成实名认证',
        confirmText: '去认证',
        success: function (r) {
          if (r.confirm) uni.navigateTo({ url: '/pages/realname/realname' })
        }
      })
    }
  })
}

module.exports = { callJob: callJob }
