const util = require('../../utils/util')

Page({
  data: {
    hasLogin: false,
    avatarUrl: '/images/default-avatar.png',
    nickName: ''
  },

  onShow() {
    this.checkLogin()
  },

  checkLogin() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({
        hasLogin: true,
        avatarUrl: userInfo.avatarUrl || '/images/default-avatar.png',
        nickName: userInfo.nickName || ''
      })
    }
  },

  onGetUserInfo(e) {
    if (e.detail.userInfo) {
      const userInfo = e.detail.userInfo
      wx.setStorageSync('userInfo', userInfo)
      this.setData({
        hasLogin: true,
        avatarUrl: userInfo.avatarUrl,
        nickName: userInfo.nickName
      })
      util.showToast('登录成功', 'success')
    } else {
      util.showToast('用户拒绝了授权')
    }
  },

  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('userInfo')
          this.setData({
            hasLogin: false,
            avatarUrl: '/images/default-avatar.png',
            nickName: ''
          })
          util.showToast('已退出')
        }
      }
    })
  },

  goToOrders() {
    wx.switchTab({ url: '/pages/order/order' })
  },

  goToAbout() {
    wx.showModal({
      title: '关于',
      content: '点餐系统 v1.0.0\n基于微信云开发构建',
      showCancel: false
    })
  }
})
