Component({
  properties: {
    count: {
      type: Number,
      value: 0
    },
    price: {
      type: Number,
      value: 0
    }
  },

  methods: {
    onViewCart() {
      this.triggerEvent('viewcart')
    }
  }
})
