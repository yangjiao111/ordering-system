const util = require('../../utils/util')

Page({
  data: {
    orderList: [],
    totalSpent: '0.00',
    avgPrice: '0.00',
    statusMap: {
      pending: '待处理',
      preparing: '制作中',
      completed: '已完成',
      cancelled: '已取消'
    },
    printingId: null
  },

  onShow() {
    this.loadOrders()
  },

  async loadOrders() {
    try {
      util.showLoading()

      const res = await wx.cloud.callFunction({
        name: 'getOrders',
        data: {}
      })

      const orders = (res.result && res.result.data) || []
      console.log('orders', orders)

      // 计算价格统计
      const rawTotal = orders.reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0)
      const totalSpent = rawTotal.toFixed(2)
      const avgPrice = orders.length > 0 ? (rawTotal / orders.length).toFixed(2) : '0.00'

      this.setData({
        orderList: orders,
        totalSpent,
        avgPrice
      })

      wx.hideLoading()
    } catch (err) {
      wx.hideLoading()
      console.error('加载订单失败:', err)
      util.showToast('加载订单失败')
    }
  },

  formatTime(date) {
    return util.formatTime(date)
  },

  // ====== 打印订单 ======
  async onPrint(e) {
    const orderId = e.currentTarget.dataset.orderId
    if (!orderId) return

    // 防止重复点击
    if (this.data.printingId === orderId) return
    this.setData({ printingId: orderId })

    try {
      util.showLoading('正在打印...')

      const res = await wx.cloud.callFunction({
        name: 'printOrder',
        data: {
          orderId,
          action: 'print'
        }
      })

      wx.hideLoading()

      if (res.result && res.result.code === 0) {
        const data = res.result.data
        util.showToast('打印成功', 'success')

        // 如果配置了打印服务器但是推送失败，提示用户
        if (data.pushResult && data.pushResult.sent === false && data.pushResult.error) {
          console.warn('[打印] HTTP推送失败:', data.pushResult.error)
        }

        // 在控制台输出打印内容，方便调试
        console.log('----- 打印内容 -----')
        console.log(data.receipt)
        console.log('--------------------')
      } else {
        throw new Error(res.result ? res.result.message : '打印失败')
      }
    } catch (err) {
      wx.hideLoading()
      console.error('打印失败:', err)
      util.showToast('打印失败：' + (err.message || '未知错误'))
    } finally {
      this.setData({ printingId: null })
    }
  },

  onPullDownRefresh() {
    this.loadOrders().then(() => {
      wx.stopPullDownRefresh()
    })
  }
})
