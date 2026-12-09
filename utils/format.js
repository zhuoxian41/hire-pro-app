// 格式化工具
function formatDate(d) {
  if (!d) return ''
  return String(d).substring(0, 10)
}

function wageText(wage, unit) {
  if (wage === null || wage === undefined) return ''
  return '¥' + wage + (unit === 'HOUR' ? '/时' : '/天')
}

function payTypeText(t) {
  return { 1: '日结', 2: '周结', 3: '其他' }[t] || ''
}

function statusText(s) {
  return { 0: '待审核', 1: '招募中', 2: '已关闭', 3: '已驳回', 4: '已下架' }[s] || ''
}

function distanceText(km) {
  if (km === null || km === undefined) return ''
  return km <= 1 ? '1km 内' : km + 'km'
}

module.exports = {
  formatDate: formatDate,
  wageText: wageText,
  payTypeText: payTypeText,
  statusText: statusText,
  distanceText: distanceText
}
