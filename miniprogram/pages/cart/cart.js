const util = require('../../utils/util')

Page({
  data: {
    cartList: [],
    totalPrice: 0,
    submitting: false
  },

  onShow() {
    this.loadCart()
  },

  loadCart() {
    const app = getApp()
    this.setData({
      cartList: app.globalData.cartList,
      totalPrice: app.globalData.totalPrice
    })
  },

  onPlus(e) {
    const id = e.currentTarget.dataset.id
    const dish = this.data.cartList.find(item => item._id === id)
    if (dish) {
      getApp().addToCart(dish)
      this.loadCart()
    }
  },

  onMinus(e) {
    const id = e.currentTarget.dataset.id
    getApp().removeFromCart(id)
    this.loadCart()
  },

  onClear() {
    wx.showModal({
      title: '提示',
      content: '确定要清空购物车吗？',
      success: (res) => {
        if (res.confirm) {
          getApp().clearCart()
          this.loadCart()
        }
      }
    })
  },

  // ====== 自动打印订单 ======
  async autoPrintOrder(orderId) {
    try {
      const res = await wx.cloud.callFunction({
        name: 'printOrder',
        data: {
          orderId,
          action: 'print'
        }
      })
      if (res.result && res.result.code === 0) {
        console.log('[自动打印] 订单', orderId, '打印成功')
        console.log('----- 打印内容 -----')
        console.log(res.result.data.receipt)
        console.log('--------------------')
      } else {
        console.warn('[自动打印] 打印失败:', res.result ? res.result.message : '未知错误')
      }
    } catch (err) {
      // 自动打印失败不影响主流程，只记日志
      console.error('[自动打印] 异常:', err.message)
    }
  },

  async onSubmit() {
    const cart = this.data.cartList
    if (cart.length === 0) {
      util.showToast('购物车是空的')
      return
    }
    if (this.data.submitting) return

    this.setData({ submitting: true })
    util.showLoading('提交订单中...')

    const app = getApp()
    const userInfo = wx.getStorageSync('userInfo') || {}

    try {
      const res = await wx.cloud.callFunction({
        name: 'createOrder',
        data: {
          items: cart.map(item => ({
            dishId: item._id,
            name: item.name,
            price: item.price,
            count: item.count,
            image: item.image
          })),
          totalPrice: app.globalData.totalPrice,
          userInfo: {
            nickName: userInfo.nickName || '',
            avatarUrl: userInfo.avatarUrl || ''
          }
        }
      })

      if (res.result && res.result.code === 0) {
        const orderId = res.result.data && res.result.data.orderId

        wx.hideLoading()
        util.showToast('下单成功！', 'success')
        app.clearCart()
        this.loadCart()

        // 自动打印订单（异步，不阻塞跳转）
        if (orderId) {
          this.autoPrintOrder(orderId)
        }

        setTimeout(() => {
          wx.switchTab({ url: '/pages/order/order' })
        }, 1500)
      } else {
        throw new Error(res.result ? res.result.message : '下单失败')
      }
    } catch (err) {
      wx.hideLoading()
      console.error('提交订单失败:', err)
      util.showToast('提交失败，请检查云开发配置')
    } finally {
      this.setData({ submitting: false })
    }
  }
})
