# 🍽️ 点餐系统 - 微信小程序

基于**微信云开发**（Cloud Base）构建的前台点餐小程序，包含菜单浏览、购物车、订单提交、订单查询等功能。

## 项目结构

```
ordering-system/
├── miniprogram/              # 小程序前端代码
│   ├── app.js                # 应用入口 + 购物车全局状态
│   ├── app.json              # 应用配置（页面/组件/Tab 注册）
│   ├── app.wxss              # 全局样式
│   ├── env.js                # 云环境配置（需填入环境 ID）
│   ├── sitemap.json
│   ├── pages/
│   │   ├── index/            # 首页 - 菜单展示 + 分类筛选
│   │   ├── cart/             # 购物车 - 加减 + 提交订单
│   │   ├── order/            # 订单列表 - 按用户隔离查询
│   │   └── profile/          # 个人中心 - 微信一键登录
│   ├── components/
│   │   ├── menu-card/        # 菜品卡片（图片/名称/价格/加减按钮）
│   │   └── cart-bar/         # 底部购物车浮层（数量/金额/跳转）
│   ├── utils/util.js         # 工具函数（时间格式化、价格格式化）
│   └── images/               # 图片资源（banner/图标/占位图/空态图）
├── cloudfunctions/           # 云函数
│   ├── login/                # 用户登录，返回 openid
│   ├── getUserInfo/          # 获取用户信息
│   ├── getMenuList/          # 获取菜品列表（支持分类筛选）
│   ├── createOrder/          # 创建订单（服务端写入 openid）
│   └── getOrders/            # 获取用户订单（按 openid 隔离）
├── project.config.json       # 小程序项目配置
└── .gitignore
```

## 快速开始

### 1. 准备工作

- 下载 **微信开发者工具**：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html
- 在 **微信公众平台** 注册小程序，获取 AppID：https://mp.weixin.qq.com/

### 2. 导入项目

1. 打开微信开发者工具 → **导入项目**
2. 目录选择：`/Users/yangjiao/ordering-system`
3. AppID：填入你的小程序 AppID
4. **后端服务**：选择「微信云开发」

### 3. 开通云环境

1. 在开发者工具顶部工具栏点击 **「云开发」** 按钮
2. 点击 **「开通」**，创建一个新的云环境
3. 记录下云环境 ID（类似于 `prod-xxxxx`）

### 4. 修改配置

打开 `miniprogram/env.js`，将云环境 ID 填入：

```js
CLOUD_ENV_ID: '你的云环境ID'    // 例如 'ordering-prod-1a2b3c'
```

> 保持 `'YOUR_CLOUD_ENV_ID'` 不变则会自动使用当前环境。

### 5. 创建数据库集合

在云开发控制台的 **「数据库」** 中创建两个集合：

| 集合名 | 权限设置 |
|--------|---------|
| `menu` | 所有用户可读，仅创建者可写 |
| `orders` | 仅创建者可读写 |

### 6. 初始化菜品数据（重要）

在云开发控制台打开 `menu` 集合，点击 **「添加记录」**，导入以下示例数据：

```json
[
  {
    "name": "宫保鸡丁",
    "price": 38,
    "category": "热菜",
    "description": "经典川菜，鸡丁嫩滑，花生酥脆，香辣可口",
    "image": "",
    "sort": 1
  },
  {
    "name": "麻婆豆腐",
    "price": 28,
    "category": "热菜",
    "description": "麻辣鲜香，入口即化",
    "image": "",
    "sort": 2
  },
  {
    "name": "清炒时蔬",
    "price": 22,
    "category": "素菜",
    "description": "当季新鲜蔬菜，清淡爽口",
    "image": "",
    "sort": 3
  },
  {
    "name": "酸辣土豆丝",
    "price": 18,
    "category": "素菜",
    "description": "酸辣开胃，脆嫩爽口",
    "image": "",
    "sort": 4
  },
  {
    "name": "西红柿蛋汤",
    "price": 15,
    "category": "汤品",
    "description": "酸甜可口，家常味道",
    "image": "",
    "sort": 5
  },
  {
    "name": "米饭",
    "price": 3,
    "category": "主食",
    "description": "东北大米，颗颗饱满",
    "image": "",
    "sort": 6
  }
]
```

> 可直接复制以上 JSON 到控制台的导入功能中。`image` 字段可选，留空会显示默认菜品图。

### 7. 部署云函数

在开发者工具的 **「编辑器」** 面板中：

1. 展开 `cloudfunctions/` 目录
2. 分别右键以下文件夹 → **「上传并部署：云端安装依赖」**
   - `login`
   - `getUserInfo`
   - `getMenuList`
   - `createOrder`
   - `getOrders`

> 上传时选择「云端安装依赖」，`wx-server-sdk` 会在云端自动安装。

### 8. 运行

点击开发者工具的 **「编译」** 按钮即可预览。

## 功能说明

### 菜单浏览（首页）
- 顶部 banner 展示推荐图
- 分类导航栏支持滑动筛选（全部 / 热菜 / 素菜 / 汤品 / 主食）
- 每个菜品显示图片、名称、描述、价格
- 点击 **+ / -** 按钮直接加入购物车

### 购物车
- 底部 Tab 切换到购物车
- 展示已选菜品列表，支持加减数量
- 点击 **「去结算」** 提交订单（通过云函数写入数据库）

### 订单
- 展示当前用户的订单列表（按时间倒序）
- 订单状态：待处理 → 制作中 → 已完成
- 支持下拉刷新

### 个人中心
- 微信用户一键登录（获取头像和昵称）
- 查看我的订单
- 退出登录

## 数据流

```
用户操作（加减购物车）
        │
        ▼
全局购物车状态（app.globalData）
        │
        ▼
提交 → createOrder 云函数
        │
        ├─ 获取用户 openid（server-side）
        ├─ 校验订单数据
        └─ 写入 orders 集合

查询 ← getOrders 云函数
        │
        ├─ 按 openid 过滤
        └─ 返回用户订单列表
```

## 云函数 API

| 云函数 | 请求参数 | 返回格式 |
|--------|---------|---------|
| `getMenuList` | `{ category?: string }` | `{ code, data: MenuItem[], message }` |
| `createOrder` | `{ items: Item[], totalPrice, userInfo? }` | `{ code, data: { orderId }, message }` |
| `getOrders` | `{ status?: string }` | `{ code, data: Order[], message }` |
| `login` | `{}` | `{ openid, appid, unionid? }` |
| `getUserInfo` | `{ nickName?, avatarUrl? }` | `{ openid, nickName, avatarUrl }` |

## 常见问题

**Q：购物车数据会丢失吗？**
A：购物车数据保存在内存中（`app.globalData`），切换页面不会丢失，但关闭小程序会清空。

**Q：如何添加菜品图片？**
A：在云开发控制台中上传图片到「存储」，获取 FileID 填入 `menu` 集合的 `image` 字段。

**Q：如何管理订单状态？**
A：当前是用户端小程序，需在云开发控制台手动修改 `orders` 集合中订单的 `status` 字段（`pending` → `preparing` → `completed`）。
