// ==========================================
// 微信云开发 - 环境配置
// ==========================================
// 1. 在微信开发者工具中点击「云开发」开通
// 2. 创建云环境后，将环境 ID 填入下方 CLOUD_ENV_ID
// 3. 在云开发控制台创建 menu、orders 两个集合
// 4. 右键 cloudfunctions/ 下云函数 → 上传并部署
// ==========================================

const env = {
  // 云环境 ID（保持 'YOUR...' 则自动使用当前默认环境）
  CLOUD_ENV_ID: 'cloud1-d3gczpi8ub0b60afd',

  // 云数据库集合名称
  COLLECTIONS: {
    MENU: 'menu',
    ORDERS: 'orders',
    USERS: 'users'
  },

  // ====== 打印配置 ======
  // 打印模式: 'local' 本地打印服务器, 'cloud' 云打印服务
  PRINT_MODE: 'local',
  // 本地打印服务器地址（局域网内运行打印代理服务的地址）
  // 例如: 'http://192.168.1.100:8080/print'
  PRINT_SERVER_URL: '',
  // 打印机名称/标识
  PRINTER_NAME: '前台打印机',
  // 下单后是否自动打印
  AUTO_PRINT: true
}

module.exports = env
