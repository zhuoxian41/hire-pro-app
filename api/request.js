// 统一请求封装：token 注入、统一错误提示、401 重登录
var env = require('../config/env.js')

var BASE_URL = env.env === 'prod' ? env.prod : env.dev

function getToken() {
  return uni.getStorageSync('zhibao-token') || ''
}

function request(options) {
  var opts = options || {}
  return new Promise(function (resolve, reject) {
    uni.request({
      url: BASE_URL + opts.url,
      method: opts.method || 'GET',
      data: opts.data,
      header: {
        'Content-Type': 'application/json',
        'zhibao-token': getToken()
      },
      success: function (res) {
        var body = res.data || {}
        if (body.code === 0) {
          resolve(body.data)
          return
        }
        if (body.code === 40101) {
          uni.removeStorageSync('zhibao-token')
          uni.navigateTo({ url: '/pages/login/login' })
          reject(body)
          return
        }
        uni.showToast({ title: body.msg || '请求失败', icon: 'none' })
        reject(body)
      },
      fail: function () {
        uni.showToast({ title: '网络异常，请稍后重试', icon: 'none' })
        reject({ msg: 'network error' })
      }
    })
  })
}

// GET 查询参数清理：uni.request 会把 JS 的 null 拼成字符串 "null"，
// 后端 Integer/Double 绑定会抛 NumberFormatException，因此空值一律不发。
function cleanGet(data) {
  if (!data || typeof data !== 'object') return data
  var out = {}
  Object.keys(data).forEach(function (k) {
    var v = data[k]
    if (v === null || v === undefined || v === '') return
    out[k] = v
  })
  return out
}

function get(url, data) {
  return request({ url: url, method: 'GET', data: cleanGet(data) })
}

function post(url, data) {
  return request({ url: url, method: 'POST', data: data })
}

function put(url, data) {
  return request({ url: url, method: 'PUT', data: data })
}

module.exports = {
  request: request,
  get: get,
  post: post,
  put: put,
  BASE_URL: BASE_URL
}
