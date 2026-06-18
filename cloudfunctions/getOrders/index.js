// 获取订单列表 - 云函数
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { status } = event
  
  try {
    let query = { openid: wxContext.OPENID }
    if (status) {
      query.status = status
    }
    
    const res = await db.collection('orders')
      .where(query)
      .orderBy('createdAt', 'desc')
      .get()
    
    return {
      code: 0,
      data: res.data,
      message: 'ok'
    }
  } catch (err) {
    return {
      code: -1,
      data: null,
      message: err.message
    }
  }
}
