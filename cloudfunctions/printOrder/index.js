// 打印订单 - 云函数
// 支持两种模式：
//   1. HTTP 模式：将格式化数据 POST 到本地打印服务器
//   2. 返回模式：仅返回格式化的文本，由客户端处理
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// ====== 打印配置 ======
// 设置为真实打印服务器地址后，将自动推送打印数据
// 格式示例: 'http://192.168.1.100:8080/print'
const PRINT_SERVER_URL = ''   // 留空则仅返回格式化文本

// 打印机名称/标识（多打印机时使用）
const PRINTER_NAME = '前台打印机'

// ====== 格式化订单为打印文本（58mm 热敏纸） ======
function formatReceipt(order, index) {
  const lines = []
  const DIVIDER = '================================'
  const LIGHT_DIV = '--------------------------------'

  // 标题
  lines.push('')
  lines.push('              【取 单 号】')
  lines.push('')
  lines.push(`            No. ${order._id.slice(-6).toUpperCase()}`)
  lines.push(DIVIDER)
  lines.push(`  桌台/方式：堂食`)
  lines.push(`  下单时间：${formatPrintTime(order.createdAt)}`)
  if (order.userInfo && order.userInfo.nickName) {
    lines.push(`  顾客姓名：${order.userInfo.nickName}`)
  }
  lines.push(DIVIDER)

  // 菜品明细
  lines.push('  菜品                   数量   金额')
  lines.push(LIGHT_DIV)

  if (order.items && order.items.length > 0) {
    order.items.forEach(item => {
      const name = item.name || '未知菜品'
      const count = item.count || 1
      const price = (item.price * count).toFixed(2)
      // 表格对齐：名称左对齐，数量右对齐，金额右对齐
      const namePart = name.length > 12 ? name.slice(0, 12) + '..' : name
      const line = `  ${namePart.padEnd(16)} x${String(count).padStart(2)}  ¥${price.padStart(6)}`
      lines.push(line)
    })
  }

  lines.push(LIGHT_DIV)
  lines.push(`  合计：¥${(order.totalPrice || 0).toFixed(2)}`)
  lines.push(DIVIDER)
  lines.push('')
  lines.push('          感谢您的惠顾！')
  lines.push('')
  lines.push('')
  lines.push('')
  lines.push('') // 走纸留白，方便撕纸

  return lines.join('\n')
}

function formatPrintTime(date) {
  if (!date) return '--'
  const d = new Date(date)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

// ====== 发送到本地打印服务器 ======
async function sendToPrinter(text, orderId) {
  if (!PRINT_SERVER_URL) {
    console.log('[printOrder] 未配置 PRINT_SERVER_URL，跳过 HTTP 推送')
    return { sent: false, reason: 'PRINT_SERVER_URL not configured' }
  }

  try {
    const res = await cloud.httpclient.request({
      method: 'POST',
      url: PRINT_SERVER_URL,
      dataType: 'json',
      data: {
        printer: PRINTER_NAME,
        orderId: orderId,
        content: text,
        timestamp: Date.now()
      }
    })
    console.log('[printOrder] HTTP 推送结果:', res)
    return { sent: true, response: res }
  } catch (err) {
    console.error('[printOrder] HTTP 推送失败:', err)
    return { sent: false, error: err.message }
  }
}

// ====== 主入口 ======
exports.main = async (event, context) => {
  const { orderId, action } = event

  if (!orderId) {
    return { code: -1, message: '缺少 orderId 参数' }
  }

  try {
    // 1. 查询订单
    const res = await db.collection('orders').doc(orderId).get()
    const order = res.data
    if (!order) {
      return { code: -1, message: '订单不存在' }
    }

    // 2. 格式化打印内容
    const receipt = formatReceipt(order)

    // 3. 推送到打印服务器（若已配置）
    let pushResult = null
    if (action !== 'preview') {
      pushResult = await sendToPrinter(receipt, orderId)
    }

    return {
      code: 0,
      data: {
        orderId,
        receipt,
        pushResult
      },
      message: 'ok'
    }
  } catch (err) {
    console.error('[printOrder] 错误:', err)
    return {
      code: -1,
      message: err.message
    }
  }
}
