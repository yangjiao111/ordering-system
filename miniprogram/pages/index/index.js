Page({
  data: {
    menuList: [],
    categories: [],
    currentCategory: '',
    cartCount: 0,
    cartPrice: 0
  },

  onLoad() {
    this.loadMenu()
    getApp().updateCartSummary()
  },

  onShow() {
    this.updateCartData()
  },

  async loadMenu() {
    wx.showLoading({ title: '加载中...', mask: true })
    try {
      const res = await this.fetchMenu()
      const list = res || []
      const cats = [...new Set(list.map(item => item.category).filter(Boolean))]
      this.setData({ menuList: list, categories: cats })
    } catch (err) {
      console.error('加载菜单失败:', err)
      wx.showToast({ title: '加载菜单失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  async fetchMenu() {
    const res = await wx.cloud.callFunction({
      name: 'getMenuList',
      data: { category: this.data.currentCategory || undefined }
    })
    return (res.result && res.result.data) || []
  },

  switchCategory(e) {
    const category = e.currentTarget.dataset.category
    this.setData({ currentCategory: category })
    wx.showLoading({ title: '筛选...', mask: true })
    this.fetchMenu().then(list => {
      this.setData({ menuList: list })
    }).catch(() => {
      wx.showToast({ title: '加载失败', icon: 'none' })
    }).finally(() => {
      wx.hideLoading()
    })
  },

  onAddToCart(e) {
    const dish = e.detail
    getApp().addToCart(dish)
    this.updateCartData()
  },

  onRemoveFromCart(e) {
    const dishId = e.detail
    getApp().removeFromCart(dishId)
    this.updateCartData()
  },

  onViewCart() {
    wx.switchTab({ url: '/pages/cart/cart' })
  },

  onClearCart() {
    wx.showModal({
      title: '提示',
      content: '确定要清空购物车吗？',
      success: (res) => {
        if (res.confirm) {
          getApp().clearCart()
          this.updateCartData()
        }
      }
    })
  },

  onPullDownRefresh() {
    this.loadMenu().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  updateCartData() {
    const app = getApp()
    this.setData({
      cartCount: app.globalData.totalCount,
      cartPrice: app.globalData.totalPrice
    })
  }
})
