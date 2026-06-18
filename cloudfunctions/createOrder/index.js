// 创建订单 - 云函数
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { items, totalPrice, userInfo } = event
  const wxContext = cloud.getWXContext()
  
  if (!items || items.length === 0) {
    return { code: -1, message: '订单为空' }
  }
  
  try {
    const order = {
      openid: wxContext.OPENID,
      items,
      totalPrice,
      userInfo: userInfo || {},
      status: 'pending',
      createdAt: db.serverDate(),
      updatedAt: db.serverDate()
    }
    
    const res = await db.collection('orders').add({
      data: order
    })
    
    return {
      code: 0,
      data: { orderId: res._id },
      message: '下单成功'
    }
  } catch (err) {
    return {
      code: -1,
      data: null,
      message: err.message
    }
  }
}
