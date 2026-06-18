// 获取菜单列表 - 云函数
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { category } = event
  
  try {
    let query = {}
    if (category) {
      query.category = category
    }
    
    const res = await db.collection('menu')
      .where(query)
      .orderBy('sort', 'asc')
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
