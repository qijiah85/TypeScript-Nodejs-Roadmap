# 综合商城项目

这是一个基于 NestJS 的完整电商系统，包含用户管理、产品管理、订单管理、支付管理等核心模块。

## 技术栈

- **语言**: TypeScript
- **框架**: NestJS
- **数据库**: PostgreSQL + Prisma
- **缓存**: Redis
- **消息队列**: BullMQ
- **部署**: Docker + Docker Compose
- **测试**: Jest + Supertest

## 功能模块

- ✅ 用户注册、登录、认证
- ✅ 产品管理（CRUD）
- ✅ 购物车管理
- ✅ 订单创建、查询、取消
- ✅ 支付处理
- ✅ JWT 身份认证
- ✅ 数据验证

## 快速开始

### 环境要求

- Node.js >= 18
- Docker >= 20
- PostgreSQL >= 15
- Redis >= 7

### 安装依赖

```bash
npm install
```

### 启动 Docker 容器

```bash
docker-compose up -d
```

### 运行数据库迁移

```bash
npx prisma migrate dev
```

### 启动开发服务器

```bash
npm run start:dev
```

### 访问 API

```bash
# 注册用户
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123", "name": "Test User"}'

# 登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'

# 获取产品列表
curl http://localhost:3000/api/products

# 创建订单（需要 Bearer Token）
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "items": [{"productId": "product-id", "quantity": 1, "price": 100}],
    "shippingAddress": "123 Main St",
    "paymentMethod": "ALIPAY"
  }'
```

## API 文档

### 用户 API

| 方法   | 路径               | 描述         |
| ------ | ------------------ | ------------ |
| POST   | /api/auth/register | 用户注册     |
| POST   | /api/auth/login    | 用户登录     |
| GET    | /api/users/profile | 获取用户信息 |
| PUT    | /api/users/profile | 更新用户信息 |
| DELETE | /api/users/profile | 删除用户     |

### 产品 API

| 方法   | 路径              | 描述               |
| ------ | ----------------- | ------------------ |
| GET    | /api/products     | 获取产品列表       |
| GET    | /api/products/:id | 获取产品详情       |
| POST   | /api/products     | 创建产品（管理员） |
| PUT    | /api/products/:id | 更新产品（管理员） |
| DELETE | /api/products/:id | 删除产品（管理员） |

### 购物车 API

| 方法   | 路径          | 描述               |
| ------ | ------------- | ------------------ |
| POST   | /api/cart     | 添加商品到购物车   |
| GET    | /api/cart     | 获取购物车         |
| PUT    | /api/cart/:id | 更新购物车商品数量 |
| DELETE | /api/cart/:id | 删除购物车商品     |
| DELETE | /api/cart     | 清空购物车         |

### 订单 API

| 方法 | 路径                   | 描述             |
| ---- | ---------------------- | ---------------- |
| POST | /api/orders            | 创建订单         |
| GET  | /api/orders            | 获取用户订单列表 |
| GET  | /api/orders/:id        | 获取订单详情     |
| PUT  | /api/orders/:id/cancel | 取消订单         |

### 支付 API

| 方法 | 路径         | 描述     |
| ---- | ------------ | -------- |
| POST | /api/payment | 创建支付 |

## 项目结构

```
src/
├── main.ts                    # 应用入口
├── app.module.ts              # 应用模块
├── config/                    # 配置文件
├── modules/                   # 业务模块
│   ├── auth/                  # 认证模块
│   ├── user/                  # 用户模块
│   ├── product/               # 产品模块
│   ├── order/                 # 订单模块
│   ├── cart/                  # 购物车模块
│   └── payment/               # 支付模块
├── prisma/                    # Prisma 数据库
├── shared/                    # 共享模块
└── utils/                     # 工具函数
```

## 测试

```bash
# 运行单元测试
npm test

# 运行测试并监听
npm run test:watch

# 运行测试覆盖率
npm run test:coverage

# 运行 E2E 测试
npm run test:e2e
```

## 构建

```bash
# 构建生产版本
npm run build

# 启动生产版本
npm start
```

## 部署

使用 Docker Compose 一键部署：

```bash
docker-compose up -d --build
```

## 许可证

MIT
