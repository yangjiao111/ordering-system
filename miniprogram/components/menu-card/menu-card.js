Component({
  properties: {
    dish: {
      type: Object,
      value: {}
    }
  },

  data: {
    dishCount: 0
  },

  lifetimes: {
    attached() {
      this.updateCount()
    }
  },

  pageLifetimes: {
    show() {
      this.updateCount()
    }
  },

  methods: {
    updateCount() {
      const app = getApp()
      const cart = app.globalData.cartList
      const item = cart.find(i => i._id === this.properties.dish._id)
      this.setData({ dishCount: item ? item.count : 0 })
    },

    onAdd() {
      getApp().addToCart(this.properties.dish)
      this.updateCount()
      this.triggerEvent('add', this.properties.dish)
    },

    onMinus() {
      getApp().removeFromCart(this.properties.dish._id)
      this.updateCount()
      this.triggerEvent('remove', this.properties.dish._id)
    }
  }
})
