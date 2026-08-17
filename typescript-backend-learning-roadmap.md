# 🚀 TypeScript 后端架构学习路线 —— 高并发、数据一致性、Redis、可观测性最佳开源项目推荐

> **适合人群**
>
> - 有一定 TypeScript / Node.js 基础
> - 希望提升到高级后端工程师 / 架构师
> - 学习大型互联网系统设计
> - 深入理解 Redis、数据库、缓存、消息队列、分布式事务
> - 希望通过真实项目提升工程能力，而不是学习 Demo

---

# 学习目标

本推荐文档围绕互联网后端系统的核心能力进行整理，重点覆盖：

- ✅ TypeScript 工程化
- ✅ Redis 高级应用
- ✅ 高并发
- ✅ 数据一致性
- ✅ 分布式事务
- ✅ 幂等设计
- ✅ 消息队列（MQ）
- ✅ 缓存设计
- ✅ 数据库事务
- ✅ Docker 部署
- ✅ Kubernetes
- ✅ OpenTelemetry
- ✅ 可观测性（Logging / Metrics / Trace）
- ✅ 容灾设计
- ✅ 大规模数据存储

---

# 推荐学习路线

```text
                TypeScript
                     │
                     ▼
               Medusa 电商系统
                     │
                     ▼
             Vendure 企业商城
                     │
                     ▼
          BullMQ + Trigger.dev
                     │
                     ▼
           Redis 深入（Lua / Streams）
                     │
                     ▼
      OpenTelemetry + SigNoz
                     │
                     ▼
             Kubernetes 部署
```

---

# 一、业务系统（最推荐）

## 1. Medusa ⭐⭐⭐⭐⭐

现代化开源电商平台。

官方网站：https://medusajs.com/

Github：https://github.com/medusajs/medusa

### 技术栈

| 技术       | 是否使用 |
| ---------- | -------- |
| TypeScript | ✅       |
| Node.js    | ✅       |
| Redis      | ✅       |
| PostgreSQL | ✅       |
| BullMQ     | ✅       |
| Docker     | ✅       |

### 能学习到

- Redis缓存
- Session
- Repository Pattern
- Service Layer
- DDD
- Saga思想
- 工作流
- 数据库事务
- Docker部署
- 插件架构
- 幂等设计

### 最值得研究模块

```
订单 → 库存 → 支付 → 退款 → 消息 → 缓存 → 补偿事务
```

这些几乎覆盖互联网电商所有核心问题。

官方文档：https://docs.medusajs.com/

---

# 2. Vendure ⭐⭐⭐⭐⭐

企业级 Headless Commerce。

Github：https://github.com/vendure-ecommerce/vendure

官网：https://www.vendure.io/

## 技术栈

- NestJS
- TypeScript
- GraphQL
- Redis
- BullMQ
- PostgreSQL

### 学习重点

- CQRS
- CommandBus
- EventBus
- Cache
- Transaction
- Worker
- Job Queue
- Plugin
- DDD

适合学习企业后台架构。

---

# 二、高并发与异步任务

## 3. BullMQ ⭐⭐⭐⭐⭐

Github：https://github.com/taskforcesh/bullmq

官方：https://docs.bullmq.io/

### 学习内容

- Redis Queue
- Lua Script
- Priority Queue
- Retry
- Backoff
- Delay Queue
- Repeat Job
- Atomic

BullMQ 是学习 Redis 最好的项目之一。

---

## 4. Trigger.dev ⭐⭐⭐⭐⭐

Github：https://github.com/triggerdotdev/trigger.dev

官网：https://trigger.dev/

### 学习重点

- Worker
- Retry
- Timeout
- Queue
- Workflow
- Idempotency
- Event
- OpenTelemetry

非常适合理解：

```
任务执行 → 失败 → 自动重试 → 幂等 → 恢复
```

---

# 三、Redis 深入

## 5. Unkey

Github：https://github.com/unkeyed/unkey

官网：https://unkey.com/

学习：

- Rate Limit
- Sliding Window
- Token Bucket
- Redis Lua
- Atomic

Redis 高频面试题几乎都有涉及。

---

# 四、预约系统

## 6. Cal.com

Github：https://github.com/calcom/cal.com

官网：https://cal.com/

学习内容：

- Prisma
- PostgreSQL
- Redis
- Queue
- Webhook
- RateLimit
- Event
- 多租户设计

---

# 五、可观测性

## 7. SigNoz ⭐⭐⭐⭐⭐

Github：https://github.com/SigNoz/signoz

官网：https://signoz.io/

学习：

- Metrics
- Logs
- Trace
- Alert
- Dashboard
- OpenTelemetry

互联网公司几乎都需要。

---

## 8. OpenObserve ⭐⭐⭐⭐⭐

Github：https://github.com/openobserve/openobserve

官网：https://openobserve.ai/

学习内容：

- 日志平台
- Trace
- Metrics
- Dashboard
- 告警
- ClickHouse 思想

---

# 六、学习 Redis 必学知识

```text
Redis

├── String
├── Hash
├── Set
├── ZSet
├── Lua
├── Streams
├── GEO
├── Bitmap
├── HyperLogLog
├── Pub/Sub
├── Cluster
├── Sentinel
├── RedLock
├── Pipeline
└── Memory Optimization
```

建议配合：https://redis.io/docs/ 一起学习。

---

# 七、推荐学习顺序

| 阶段     | 项目        | 重点        |
| -------- | ----------- | ----------- |
| 第一阶段 | Medusa      | 电商业务    |
| 第二阶段 | Vendure     | 企业架构    |
| 第三阶段 | BullMQ      | Redis + MQ  |
| 第四阶段 | Trigger.dev | 工作流      |
| 第五阶段 | Redis 官方  | Streams/Lua |
| 第六阶段 | SigNoz      | Trace       |
| 第七阶段 | OpenObserve | Log         |
| 第八阶段 | Kubernetes  | 部署        |

---

# 八、知识覆盖矩阵

| 能力       | Medusa     | Vendure    | BullMQ     | Trigger    | SigNoz     | OpenObserve |
| ---------- | ---------- | ---------- | ---------- | ---------- | ---------- | ----------- |
| TypeScript | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐       | ⭐          |
| Redis      | ⭐⭐⭐⭐   | ⭐⭐⭐⭐   | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐         | ⭐          |
| 高并发     | ⭐⭐⭐     | ⭐⭐⭐⭐   | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐         | ⭐          |
| 数据一致性 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐     | ⭐⭐⭐⭐   | ❌         | ❌          |
| 幂等设计   | ⭐⭐⭐⭐   | ⭐⭐⭐⭐   | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ❌         | ❌          |
| 分布式事务 | ⭐⭐⭐⭐   | ⭐⭐⭐⭐   | ⭐⭐       | ⭐⭐⭐⭐   | ❌         | ❌          |
| MQ         | ⭐⭐⭐     | ⭐⭐⭐⭐   | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ❌         | ❌          |
| Docker     | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐  |
| Kubernetes | ⭐⭐⭐     | ⭐⭐⭐     | ⭐⭐⭐     | ⭐⭐⭐     | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐  |
| 可观测性   | ⭐⭐       | ⭐⭐       | ⭐⭐       | ⭐⭐⭐⭐   | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐  |

---

# 九、最终推荐（★★★★★）

如果目标是进入大厂后端、成为高级工程师或架构师，建议按以下顺序深入学习：

1. **Medusa** —— 学业务、事务、缓存、订单一致性
2. **Vendure** —— 学 DDD、CQRS、企业级架构
3. **BullMQ** —— 学 Redis 队列、Lua、延迟任务、重试
4. **Trigger.dev** —— 学工作流、幂等、异步任务、容错
5. **Redis 官方文档** —— 深入数据结构、Streams、Cluster、Sentinel
6. **SigNoz** —— 学 OpenTelemetry、链路追踪、指标监控
7. **OpenObserve** —— 学日志平台、可观测性、大规模日志处理
8. **Kubernetes** —— 学部署、弹性扩缩容、容灾恢复

---

# 十、官方资源汇总

| 名称        | 官方网站               | GitHub                                       |
| ----------- | ---------------------- | -------------------------------------------- |
| Medusa      | https://medusajs.com   | https://github.com/medusajs/medusa           |
| Vendure     | https://www.vendure.io | https://github.com/vendure-ecommerce/vendure |
| BullMQ      | https://docs.bullmq.io | https://github.com/taskforcesh/bullmq        |
| Trigger.dev | https://trigger.dev    | https://github.com/triggerdotdev/trigger.dev |
| Cal.com     | https://cal.com        | https://github.com/calcom/cal.com            |
| Unkey       | https://unkey.com      | https://github.com/unkeyed/unkey             |
| SigNoz      | https://signoz.io      | https://github.com/SigNoz/signoz             |
| OpenObserve | https://openobserve.ai | https://github.com/openobserve/openobserve   |
| Redis       | https://redis.io       | https://github.com/redis/redis               |

---

> **总结**
>
> 本文推荐的项目均为当前社区活跃、工程质量较高、支持 Docker 部署的真实开源项目，覆盖了从业务系统、高并发、Redis、消息队列、数据一致性、可观测性到云原生部署的完整学习路径。建议结合官方文档、源码阅读和实践部署进行学习，以获得系统性的后端架构能力提升。
