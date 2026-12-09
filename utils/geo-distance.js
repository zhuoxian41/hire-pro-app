// Haversine 距离计算（km，四舍五入 1 位）
function distanceKm(lat1, lng1, lat2, lng2) {
  var R = 6371
  var dLat = toRad(lat2 - lat1)
  var dLng = toRad(lng2 - lng1)
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  var d = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(d * 10) / 10
}

function toRad(deg) {
  return (deg * Math.PI) / 180
}

module.exports = { distanceKm: distanceKm }
