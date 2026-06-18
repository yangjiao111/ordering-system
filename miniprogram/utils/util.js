const formatTime = date => {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = (d.getMonth() + 1).toString().padStart(2, '0')
  const day = d.getDate().toString().padStart(2, '0')
  const hour = d.getHours().toString().padStart(2, '0')
  const min = d.getMinutes().toString().padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${min}`
}

const formatPrice = price => `¥${Number(price).toFixed(2)}`

const showToast = (title, icon = 'none') => {
  wx.showToast({ title, icon, duration: 2000 })
}

const showLoading = (title = '加载中...') => {
  wx.showLoading({ title, mask: true })
}

module.exports = {
  formatTime,
  formatPrice,
  showToast,
  showLoading
}
