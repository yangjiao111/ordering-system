const { CLOUD_ENV_ID, COLLECTIONS } = require('./env')

// 用户未配置云环境 ID 时，自动使用当前默认环境
const resolvedEnv = CLOUD_ENV_ID && CLOUD_ENV_ID !== 'YOUR_CLOUD_ENV_ID'
  ? CLOUD_ENV_ID
  : wx.cloud.DYNAMIC_CURRENT_ENV

App({
  globalData: {
    cartList: [],
    totalPrice: 0,
    totalCount: 0,
    collections: COLLECTIONS
  },

  onLaunch() {
    wx.cloud.init({
      env: resolvedEnv,
      traceUser: true
    })
  },

  addToCart(dish) {
    const cart = this.globalData.cartList
    const index = cart.findIndex(item => item._id === dish._id)
    if (index > -1) {
      cart[index].count += 1
    } else {
      cart.push({ ...dish, count: 1 })
    }
    this.updateCartSummary()
  },

  removeFromCart(dishId) {
    const cart = this.globalData.cartList
    const index = cart.findIndex(item => item._id === dishId)
    if (index > -1) {
      if (cart[index].count > 1) {
        cart[index].count -= 1
      } else {
        cart.splice(index, 1)
      }
    }
    this.updateCartSummary()
  },

  clearCart() {
    this.globalData.cartList = []
    this.updateCartSummary()
  },

  updateCartSummary() {
    const cart = this.globalData.cartList
    let totalPrice = 0
    let totalCount = 0
    cart.forEach(item => {
      totalPrice += item.price * item.count
      totalCount += item.count
    })
    this.globalData.totalPrice = Math.round(totalPrice * 100) / 100
    this.globalData.totalCount = totalCount
  }
})
