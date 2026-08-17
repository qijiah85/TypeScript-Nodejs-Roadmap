# 第 17 章：DDD（领域驱动设计）

## 🎯 学习目标

- 理解 DDD 核心概念
- 掌握实体和值对象
- 理解聚合和聚合根
- 掌握领域事件
- 理解仓储模式

---

## 1. DDD 简介

### 1.1 什么是 DDD

领域驱动设计（Domain-Driven Design，简称 DDD）是一种软件开发方法，强调以领域模型为核心来驱动软件设计。

### 1.2 DDD 核心概念

| 概念                              | 说明               |
| --------------------------------- | ------------------ |
| **领域（Domain）**                | 业务领域，问题空间 |
| **子域（Subdomain）**             | 领域的细分         |
| **限界上下文（Bounded Context）** | 领域模型的边界     |
| **实体（Entity）**                | 有唯一标识的对象   |
| **值对象（Value Object）**        | 没有唯一标识的对象 |
| **聚合（Aggregate）**             | 一组相关对象的集合 |
| **聚合根（Aggregate Root）**      | 聚合的入口点       |
| **领域服务（Domain Service）**    | 领域操作           |
| **领域事件（Domain Event）**      | 领域中发生的事件   |
| **仓储（Repository）**            | 数据访问接口       |

---

## 2. 实体和值对象

### 2.1 实体

```typescript
// 实体：有唯一标识
class Order {
  private _id: string;
  private _items: OrderItem[] = [];
  private _totalAmount: number = 0;
  private _status: OrderStatus = OrderStatus.PENDING;

  constructor(id: string) {
    this._id = id;
  }

  get id(): string {
    return this._id;
  }

  get items(): readonly OrderItem[] {
    return this._items;
  }

  get totalAmount(): number {
    return this._totalAmount;
  }

  get status(): OrderStatus {
    return this._status;
  }

  addItem(productId: string, quantity: number, price: number): void {
    const item = new OrderItem(productId, quantity, price);
    this._items.push(item);
    this._totalAmount += quantity * price;
  }

  removeItem(productId: string): void {
    const index = this._items.findIndex((item) => item.productId === productId);
    if (index !== -1) {
      const item = this._items[index];
      this._totalAmount -= item.quantity * item.price;
      this._items.splice(index, 1);
    }
  }

  pay(): void {
    if (this._status !== OrderStatus.PENDING) {
      throw new Error('Order is not in pending status');
    }
    this._status = OrderStatus.PAID;
  }

  ship(): void {
    if (this._status !== OrderStatus.PAID) {
      throw new Error('Order is not paid');
    }
    this._status = OrderStatus.SHIPPED;
  }
}

enum OrderStatus {
  PENDING = 'pending',
  PAID = 'paid',
  SHIPPED = 'shipped',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}
```

### 2.2 值对象

```typescript
// 值对象：没有唯一标识，相等性基于值
class Money {
  private _amount: number;
  private _currency: string;

  constructor(amount: number, currency: string) {
    if (amount < 0) {
      throw new Error('Amount cannot be negative');
    }
    if (!currency) {
      throw new Error('Currency is required');
    }

    this._amount = amount;
    this._currency = currency;
  }

  get amount(): number {
    return this._amount;
  }

  get currency(): string {
    return this._currency;
  }

  equals(other: Money): boolean {
    return this._amount === other._amount && this._currency === other._currency;
  }

  add(other: Money): Money {
    if (this._currency !== other._currency) {
      throw new Error('Currencies must match');
    }
    return new Money(this._amount + other._amount, this._currency);
  }

  subtract(other: Money): Money {
    if (this._currency !== other._currency) {
      throw new Error('Currencies must match');
    }
    if (this._amount < other._amount) {
      throw new Error('Insufficient funds');
    }
    return new Money(this._amount - other._amount, this._currency);
  }
}

// 使用值对象
const price1 = new Money(100, 'CNY');
const price2 = new Money(50, 'CNY');

const total = price1.add(price2); // Money { amount: 150, currency: 'CNY' }
const difference = price1.subtract(price2); // Money { amount: 50, currency: 'CNY' }

console.log(price1.equals(price2)); // false
```

---

## 3. 聚合和聚合根

### 3.1 聚合设计

```typescript
// 聚合根：Order
class Order {
  private _id: string;
  private _customerId: string;
  private _items: OrderItem[] = [];
  private _totalAmount: Money;
  private _status: OrderStatus;
  private _createdAt: Date;

  constructor(id: string, customerId: string) {
    this._id = id;
    this._customerId = customerId;
    this._totalAmount = new Money(0, 'CNY');
    this._status = OrderStatus.PENDING;
    this._createdAt = new Date();
  }

  // 业务方法
  addItem(productId: string, quantity: number, price: Money): void {
    if (quantity <= 0) {
      throw new Error('Quantity must be positive');
    }

    const existingItem = this._items.find(
      (item) => item.productId === productId,
    );

    if (existingItem) {
      existingItem.increaseQuantity(quantity);
    } else {
      const item = new OrderItem(productId, quantity, price);
      this._items.push(item);
    }

    this._totalAmount = this._totalAmount.add(price.multiply(quantity));
  }

  removeItem(productId: string): void {
    const index = this._items.findIndex((item) => item.productId === productId);

    if (index !== -1) {
      const item = this._items[index];
      this._totalAmount = this._totalAmount.subtract(item.totalPrice);
      this._items.splice(index, 1);
    }
  }

  // 订单状态转换
  pay(): void {
    if (this._status !== OrderStatus.PENDING) {
      throw new Error('Cannot pay for non-pending order');
    }
    this._status = OrderStatus.PAID;
  }

  ship(): void {
    if (this._status !== OrderStatus.PAID) {
      throw new Error('Cannot ship non-paid order');
    }
    this._status = OrderStatus.SHIPPED;
  }

  complete(): void {
    if (this._status !== OrderStatus.SHIPPED) {
      throw new Error('Cannot complete non-shipped order');
    }
    this._status = OrderStatus.COMPLETED;
  }

  cancel(): void {
    if (this._status === OrderStatus.COMPLETED) {
      throw new Error('Cannot cancel completed order');
    }
    this._status = OrderStatus.CANCELLED;
  }
}

// 聚合内的实体
class OrderItem {
  private _productId: string;
  private _quantity: number;
  private _price: Money;

  constructor(productId: string, quantity: number, price: Money) {
    this._productId = productId;
    this._quantity = quantity;
    this._price = price;
  }

  get productId(): string {
    return this._productId;
  }

  get quantity(): number {
    return this._quantity;
  }

  get price(): Money {
    return this._price;
  }

  get totalPrice(): Money {
    return this._price.multiply(this._quantity);
  }

  increaseQuantity(amount: number): void {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    this._quantity += amount;
  }

  decreaseQuantity(amount: number): void {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    if (this._quantity < amount) {
      throw new Error('Cannot decrease below zero');
    }
    this._quantity -= amount;
  }
}
```

### 3.2 聚合边界

```
Order (聚合根)
├── OrderItem[] (聚合内实体)
│   ├── productId
│   ├── quantity
│   └── price (Money 值对象)
├── totalAmount (Money 值对象)
├── status (OrderStatus 枚举)
└── createdAt (Date)

规则：
1. 只能通过聚合根访问聚合内的对象
2. 聚合内的对象不能被外部直接修改
3. 聚合作为一个整体进行持久化
```

---

## 4. 领域服务

```typescript
// 领域服务：处理跨聚合的业务逻辑
interface OrderService {
  createOrder(customerId: string, items: OrderItemDTO[]): Promise<Order>;
  cancelOrder(orderId: string): Promise<void>;
  processPayment(
    orderId: string,
    paymentDetails: PaymentDetails,
  ): Promise<void>;
}

class OrderServiceImpl implements OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly productRepository: ProductRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly eventBus: EventBus,
  ) {}

  async createOrder(customerId: string, items: OrderItemDTO[]): Promise<Order> {
    // 验证客户
    const customer = await this.customerRepository.findById(customerId);
    if (!customer) {
      throw new Error('Customer not found');
    }

    // 创建订单
    const order = new Order(this.generateOrderId(), customerId);

    // 添加订单项
    for (const item of items) {
      const product = await this.productRepository.findById(item.productId);
      if (!product) {
        throw new Error(`Product ${item.productId} not found`);
      }

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product ${item.productId}`);
      }

      order.addItem(item.productId, item.quantity, product.price);
    }

    // 保存订单
    await this.orderRepository.save(order);

    // 发布领域事件
    await this.eventBus.publish('order.created', {
      orderId: order.id,
      customerId,
      totalAmount: order.totalAmount.amount,
    });

    return order;
  }

  async cancelOrder(orderId: string): Promise<void> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    order.cancel();
    await this.orderRepository.save(order);

    await this.eventBus.publish('order.cancelled', { orderId });
  }

  async processPayment(
    orderId: string,
    paymentDetails: PaymentDetails,
  ): Promise<void> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // 调用外部支付服务
    const paymentResult = await this.paymentGateway.processPayment(
      paymentDetails,
      order.totalAmount,
    );

    if (!paymentResult.success) {
      throw new Error('Payment failed');
    }

    order.pay();
    await this.orderRepository.save(order);

    await this.eventBus.publish('order.paid', { orderId });
  }

  private generateOrderId(): string {
    return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

---

## 5. 领域事件

### 5.1 定义领域事件

```typescript
// 领域事件基类
abstract class DomainEvent {
  private _occurredAt: Date;

  constructor() {
    this._occurredAt = new Date();
  }

  get occurredAt(): Date {
    return this._occurredAt;
  }

  abstract get name(): string;
}

// 具体领域事件
class OrderCreatedEvent extends DomainEvent {
  constructor(
    public readonly orderId: string,
    public readonly customerId: string,
    public readonly totalAmount: number,
  ) {
    super();
  }

  get name(): string {
    return 'order.created';
  }
}

class OrderPaidEvent extends DomainEvent {
  constructor(public readonly orderId: string) {
    super();
  }

  get name(): string {
    return 'order.paid';
  }
}

class OrderShippedEvent extends DomainEvent {
  constructor(public readonly orderId: string) {
    super();
  }

  get name(): string {
    return 'order.shipped';
  }
}

class OrderCompletedEvent extends DomainEvent {
  constructor(public readonly orderId: string) {
    super();
  }

  get name(): string {
    return 'order.completed';
  }
}

class OrderCancelledEvent extends DomainEvent {
  constructor(public readonly orderId: string) {
    super();
  }

  get name(): string {
    return 'order.cancelled';
  }
}
```

### 5.2 事件总线

```typescript
// 事件总线
interface EventBus {
  publish(event: DomainEvent): Promise<void>;
  subscribe<T extends DomainEvent>(
    eventName: string,
    handler: (event: T) => Promise<void>,
  ): void;
}

class InMemoryEventBus implements EventBus {
  private handlers: Map<string, Function[]> = new Map();

  subscribe<T extends DomainEvent>(
    eventName: string,
    handler: (event: T) => Promise<void>,
  ): void {
    if (!this.handlers.has(eventName)) {
      this.handlers.set(eventName, []);
    }
    this.handlers.get(eventName)!.push(handler);
  }

  async publish(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.name) || [];

    for (const handler of handlers) {
      try {
        await handler(event);
      } catch (err) {
        console.error(`Error handling event ${event.name}:`, err);
      }
    }
  }
}

// 使用事件总线
const eventBus = new InMemoryEventBus();

// 订阅订单创建事件
eventBus.subscribe<OrderCreatedEvent>('order.created', async (event) => {
  console.log('Order created:', event.orderId);
});

// 订阅订单支付事件
eventBus.subscribe<OrderPaidEvent>('order.paid', async (event) => {
  console.log('Order paid:', event.orderId);
});

// 发布事件
await eventBus.publish(new OrderCreatedEvent('ORD-123', 'CUS-456', 100));
```

### 5.3 事件溯源

```typescript
// 事件溯源：通过事件重建状态
class EventStore {
  private events: DomainEvent[] = [];

  async append(event: DomainEvent): Promise<void> {
    this.events.push(event);
  }

  async getEventsForAggregate(aggregateId: string): Promise<DomainEvent[]> {
    return this.events.filter((event) => {
      // 根据聚合 ID 过滤事件
      // 具体实现取决于事件结构
      return true;
    });
  }

  async replay(aggregateId: string): Promise<Order> {
    const events = await this.getEventsForAggregate(aggregateId);
    const order = new Order(aggregateId, '');

    for (const event of events) {
      switch (event.name) {
        case 'order.created':
          // 应用创建事件
          break;
        case 'order.item.added':
          // 应用添加订单项事件
          break;
        case 'order.paid':
          order.pay();
          break;
        case 'order.shipped':
          order.ship();
          break;
      }
    }

    return order;
  }
}
```

---

## 6. 仓储模式

### 6.1 仓储接口

```typescript
// 仓储接口
interface Repository<T> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
  delete(entity: T): Promise<void>;
}

// 订单仓储接口
interface OrderRepository extends Repository<Order> {
  findByCustomerId(customerId: string): Promise<Order[]>;
  findByStatus(status: OrderStatus): Promise<Order[]>;
}

// 产品仓储接口
interface ProductRepository extends Repository<Product> {
  findByName(name: string): Promise<Product | null>;
  findByCategory(category: string): Promise<Product[]>;
}

// 客户仓储接口
interface CustomerRepository extends Repository<Customer> {
  findByEmail(email: string): Promise<Customer | null>;
}
```

### 6.2 仓储实现

```typescript
// Prisma 订单仓储实现
class PrismaOrderRepository implements OrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Order | null> {
    const orderData = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!orderData) {
      return null;
    }

    return this.toDomain(orderData);
  }

  async findAll(): Promise<Order[]> {
    const ordersData = await this.prisma.order.findMany({
      include: { items: true },
    });

    return ordersData.map(this.toDomain);
  }

  async findByCustomerId(customerId: string): Promise<Order[]> {
    const ordersData = await this.prisma.order.findMany({
      where: { customerId },
      include: { items: true },
    });

    return ordersData.map(this.toDomain);
  }

  async findByStatus(status: OrderStatus): Promise<Order[]> {
    const ordersData = await this.prisma.order.findMany({
      where: { status },
      include: { items: true },
    });

    return ordersData.map(this.toDomain);
  }

  async save(order: Order): Promise<void> {
    const data = this.toPersistence(order);

    await this.prisma.order.upsert({
      where: { id: order.id },
      create: data,
      update: data,
    });
  }

  async delete(order: Order): Promise<void> {
    await this.prisma.order.delete({
      where: { id: order.id },
    });
  }

  private toDomain(orderData: OrderData): Order {
    const order = new Order(orderData.id, orderData.customerId);

    orderData.items.forEach((item) => {
      order.addItem(
        item.productId,
        item.quantity,
        new Money(item.price, 'CNY'),
      );
    });

    // 设置状态
    // ...

    return order;
  }

  private toPersistence(order: Order) {
    return {
      id: order.id,
      customerId: order.customerId,
      totalAmount: order.totalAmount.amount,
      status: order.status,
      items: {
        deleteMany: {},
        createMany: {
          data: order.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price.amount,
          })),
        },
      },
    };
  }
}
```

---

## 7. DDD 架构分层

### 7.1 分层结构

```
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                      │
│           (Controllers, REST API, GraphQL)                  │
├─────────────────────────────────────────────────────────────┤
│                     Application Layer                       │
│              (Use Cases, Application Services)              │
├─────────────────────────────────────────────────────────────┤
│                      Domain Layer                           │
│    (Entities, Value Objects, Aggregates, Domain Services)   │
├─────────────────────────────────────────────────────────────┤
│                   Infrastructure Layer                      │
│    (Repositories, External APIs, Database, Messaging)      │
└─────────────────────────────────────────────────────────────┘
```

### 7.2 依赖方向

```
Presentation -> Application -> Domain <- Infrastructure
```

- Presentation 层依赖 Application 层
- Application 层依赖 Domain 层
- Infrastructure 层依赖 Domain 层（通过依赖倒置）
- Domain 层不依赖任何其他层

---

## 8. 常见错误

### 8.1 贫血模型

```typescript
// 错误：贫血模型（只有数据，没有行为）
class Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
}

// 业务逻辑在服务中
class OrderService {
  addItem(order: Order, productId: string, quantity: number, price: number) {
    order.items.push({ productId, quantity, price });
    order.totalAmount += quantity * price;
  }
}

// 正确：富领域模型
class Order {
  private _items: OrderItem[] = [];
  private _totalAmount: Money;

  addItem(productId: string, quantity: number, price: Money) {
    // 业务逻辑在实体内部
    const item = new OrderItem(productId, quantity, price);
    this._items.push(item);
    this._totalAmount = this._totalAmount.add(price.multiply(quantity));
  }
}
```

### 8.2 跨越聚合边界

```typescript
// 错误：直接修改其他聚合的对象
class OrderService {
  async createOrder(customerId: string, items: OrderItemDTO[]) {
    const order = new Order(orderId, customerId);

    for (const item of items) {
      const product = await this.productRepository.findById(item.productId);

      // 直接修改产品库存（跨越聚合边界）
      product.decreaseStock(item.quantity); // ❌
      await this.productRepository.save(product);

      order.addItem(item.productId, item.quantity, product.price);
    }

    await this.orderRepository.save(order);
  }
}

// 正确：通过领域事件通知
class OrderService {
  async createOrder(customerId: string, items: OrderItemDTO[]) {
    const order = new Order(orderId, customerId);

    for (const item of items) {
      const product = await this.productRepository.findById(item.productId);
      order.addItem(item.productId, item.quantity, product.price);
    }

    await this.orderRepository.save(order);

    // 发布事件，由库存服务处理
    await this.eventBus.publish(new OrderCreatedEvent(order.id, items));
  }
}
```

### 8.3 仓储返回 DTO

```typescript
// 错误：仓储返回 DTO
class OrderRepository {
  async findById(id: string): Promise<OrderDTO> {
    // 返回 DTO
  }
}

// 正确：仓储返回领域实体
class OrderRepository {
  async findById(id: string): Promise<Order | null> {
    // 返回领域实体
  }
}
```

---

## 9. 面试题

### Q1: 什么是 DDD？

**A**: 领域驱动设计是一种软件开发方法，强调以领域模型为核心，通过业务专家和开发人员的协作来构建高质量的软件系统。

### Q2: 实体和值对象有什么区别？

**A**: 实体有唯一标识，相等性基于标识；值对象没有唯一标识，相等性基于值。

### Q3: 什么是聚合和聚合根？

**A**: 聚合是一组相关对象的集合，作为一个整体进行管理；聚合根是聚合的入口点，所有对聚合内对象的访问都必须通过聚合根。

### Q4: 领域事件的作用是什么？

**A**: 领域事件用于通知其他部分领域中发生的重要事件，实现解耦和最终一致性。

---

## 📚 推荐资源

- [Domain-Driven Design: Tackling Complexity in the Heart of Software](https://book.douban.com/subject/26358403/)
- [Implementing Domain-Driven Design](https://book.douban.com/subject/26708146/)
- [DDD Reference](https://domainlanguage.com/ddd/reference/)

---

## 🔗 下一章

[18-综合商城项目.md](./18-综合商城项目.md)
