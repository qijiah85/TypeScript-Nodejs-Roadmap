# 第 6 章：NestJS

## 🎯 学习目标

- 理解 NestJS 框架架构
- 掌握模块、控制器、服务的概念
- 掌握依赖注入机制
- 理解中间件、守卫、拦截器、过滤器
- 掌握数据库集成与 ORM

---

## 1. NestJS 简介

### 1.1 什么是 NestJS

NestJS 是一个用于构建高效、可扩展的 Node.js 服务器端应用的框架。它使用 TypeScript，结合了 OOP、FP 和 FRP 的最佳实践。

### 1.2 核心特点

- **模块化架构**：基于模块组织代码
- **依赖注入**：内置依赖注入容器
- **装饰器驱动**：使用装饰器定义路由、中间件等
- **类型安全**：完整的 TypeScript 支持
- **可扩展**：支持 Express 和 Fastify

### 1.3 安装

```bash
# 安装 Nest CLI
npm install -g @nestjs/cli

# 创建新项目
nest new my-app

# 进入项目目录
cd my-app

# 启动开发服务器
npm run start:dev
```

---

## 2. 核心概念

### 2.1 模块（Module）

```typescript
import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService], // 导出供其他模块使用
})
export class UserModule {}
```

### 2.2 控制器（Controller）

```typescript
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
```

### 2.3 服务（Service）

```typescript
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  private users = [];

  findAll() {
    return this.users;
  }

  findOne(id: string) {
    return this.users.find((user) => user.id === id);
  }

  create(createUserDto: CreateUserDto) {
    const user = {
      id: Date.now().toString(),
      ...createUserDto,
    };
    this.users.push(user);
    return user;
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    const index = this.users.findIndex((user) => user.id === id);
    if (index === -1) {
      throw new Error('User not found');
    }
    this.users[index] = { ...this.users[index], ...updateUserDto };
    return this.users[index];
  }

  remove(id: string) {
    const index = this.users.findIndex((user) => user.id === id);
    if (index === -1) {
      throw new Error('User not found');
    }
    return this.users.splice(index, 1)[0];
  }
}
```

### 2.4 DTO（数据传输对象）

```typescript
// create-user.dto.ts
import { IsString, IsEmail, IsOptional, IsNumber } from 'class-validator';

export class CreateUserDto {
  @IsString()
  readonly name: string;

  @IsEmail()
  readonly email: string;

  @IsOptional()
  @IsNumber()
  readonly age?: number;
}

// update-user.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {}
```

---

## 3. 依赖注入

### 3.1 基本注入

```typescript
import { Injectable } from '@nestjs/common';

@Injectable()
export class DatabaseService {
  connect() {
    console.log('Connected to database');
  }
}

@Injectable()
export class UserService {
  constructor(private readonly databaseService: DatabaseService) {}

  findAll() {
    this.databaseService.connect();
    return [];
  }
}
```

### 3.2 自定义提供者

```typescript
import { Module, Provider } from '@nestjs/common';

// 使用 useValue
const connectionString: Provider = {
  provide: 'DATABASE_CONNECTION',
  useValue: 'mongodb://localhost:27017/myapp',
};

// 使用 useFactory
const databaseProvider: Provider = {
  provide: 'DATABASE',
  useFactory: (connectionString: string) => {
    return new Database(connectionString);
  },
  inject: ['DATABASE_CONNECTION'],
};

@Module({
  providers: [connectionString, databaseProvider],
})
export class DatabaseModule {}
```

### 3.3 作用域

```typescript
import { Injectable, Scope } from '@nestjs/common';

// 默认：单例模式
@Injectable()
export class SingletonService {}

// 请求作用域：每个请求创建一个新实例
@Injectable({ scope: Scope.REQUEST })
export class RequestScopedService {}

// 事务作用域：每个事务创建一个新实例
@Injectable({ scope: Scope.TRANSIENT })
export class TransientService {}
```

---

## 4. 中间件

### 4.1 创建中间件

```typescript
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log(`Request: ${req.method} ${req.path}`);
    next();
  }
}
```

### 4.2 应用中间件

```typescript
import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { LoggerMiddleware } from './logger.middleware';
import { UserController } from './user.controller';

@Module({})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes(UserController); // 应用到特定控制器
  }
}

// 应用到所有路由
consumer.apply(LoggerMiddleware).forRoutes('*');

// 应用到特定路由和方法
consumer
  .apply(LoggerMiddleware)
  .forRoutes({ path: 'users', method: RequestMethod.GET });
```

### 4.3 函数式中间件

```typescript
export function logger(req: Request, res: Response, next: NextFunction) {
  console.log(`Request: ${req.method} ${req.path}`);
  next();
}

// 在模块中使用
consumer.apply(logger).forRoutes('*');
```

---

## 5. 守卫（Guard）

### 5.1 创建守卫

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization;

    // 验证 token
    if (!token) {
      return false;
    }

    const decoded = verifyToken(token);
    return !!decoded;
  }
}
```

### 5.2 使用守卫

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard';

@Controller('users')
@UseGuards(AuthGuard) // 控制器级别
export class UserController {
  @Get()
  findAll() {
    return [];
  }

  @Get(':id')
  @UseGuards(AuthGuard) // 方法级别
  findOne(@Param('id') id: string) {
    return {};
  }
}
```

### 5.3 角色守卫

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<string[]>('roles', context.getHandler());

    if (!roles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    return roles.includes(user.role);
  }
}

// 使用装饰器
import { SetMetadata } from '@nestjs/common';

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);

@Controller('admin')
@UseGuards(RolesGuard)
export class AdminController {
  @Get()
  @Roles('admin')
  getAdminData() {
    return {};
  }
}
```

---

## 6. 拦截器（Interceptor）

### 6.1 创建拦截器

```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
        timestamp: Date.now(),
      })),
    );
  }
}
```

### 6.2 使用拦截器

```typescript
import { Controller, Get, UseInterceptors } from '@nestjs/common';
import { TransformInterceptor } from './transform.interceptor';

@Controller('users')
@UseInterceptors(TransformInterceptor)
export class UserController {
  @Get()
  findAll() {
    return [{ id: 1, name: 'Alice' }];
    // 返回：{ success: true, data: [...], timestamp: ... }
  }
}
```

### 6.3 异常拦截器

```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
} from '@nestjs/common';
import { Observable, catchError } from 'rxjs';

@Injectable()
export class ErrorInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((err) => {
        if (err instanceof HttpException) {
          return throwError(
            () =>
              new HttpException(
                {
                  success: false,
                  error: err.getResponse(),
                },
                err.getStatus(),
              ),
          );
        }

        return throwError(
          () =>
            new HttpException(
              {
                success: false,
                error: 'Internal server error',
              },
              500,
            ),
        );
      }),
    );
  }
}
```

---

## 7. 过滤器（Filter）

### 7.1 创建过滤器

```typescript
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    const status = exception.getStatus();

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message,
    });
  }
}
```

### 7.2 使用过滤器

```typescript
import { Controller, Get, UseFilters } from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

@Controller('users')
@UseFilters(HttpExceptionFilter)
export class UserController {
  @Get(':id')
  findOne(@Param('id') id: string) {
    throw new HttpException('User not found', 404);
  }
}

// 全局使用
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(3000);
}

bootstrap();
```

---

## 8. 管道（Pipe）

### 8.1 创建管道

```typescript
import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';

@Injectable()
export class ParseIntPipe implements PipeTransform<string, number> {
  transform(value: string, metadata: ArgumentMetadata): number {
    const val = parseInt(value, 10);

    if (isNaN(val)) {
      throw new BadRequestException('Validation failed');
    }

    return val;
  }
}
```

### 8.2 使用管道

```typescript
import { Controller, Get, Param, UsePipes } from '@nestjs/common';
import { ParseIntPipe } from './parse-int.pipe';

@Controller('users')
export class UserController {
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return { id };
  }
}
```

### 8.3 验证管道

```bash
npm install class-validator class-transformer
```

```typescript
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 移除未装饰的属性
      forbidNonWhitelisted: true, // 禁止未装饰的属性
      transform: true, // 自动转换类型
    }),
  );

  await app.listen(3000);
}

bootstrap();
```

---

## 9. 数据库集成

### 9.1 TypeORM 集成

```bash
npm install @nestjs/typeorm typeorm pg
```

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserService } from './user.service';
import { UserController } from './user.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UserService],
  controllers: [UserController],
})
export class UserModule {}

// app.module.ts
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'password',
      database: 'mydb',
      entities: [User],
      synchronize: true,
    }),
    UserModule,
  ],
})
export class AppModule {}
```

### 9.2 实体定义

```typescript
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  age: number;
}
```

### 9.3 使用 Repository

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async findOne(id: number): Promise<User> {
    return this.userRepository.findOneBy({ id });
  }

  async create(user: Partial<User>): Promise<User> {
    const newUser = this.userRepository.create(user);
    return this.userRepository.save(newUser);
  }
}
```

---

## 10. GraphQL

### 10.1 安装依赖

```bash
npm install @nestjs/graphql @nestjs/apollo graphql apollo-server-express
```

### 10.2 配置 GraphQL

```typescript
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: 'schema.gql',
    }),
  ],
})
export class AppModule {}
```

### 10.3 创建 Resolver

```typescript
import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './user.entity';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => [User])
  users() {
    return this.userService.findAll();
  }

  @Query(() => User)
  user(@Args('id') id: number) {
    return this.userService.findOne(id);
  }

  @Mutation(() => User)
  createUser(@Args('name') name: string, @Args('email') email: string) {
    return this.userService.create({ name, email });
  }
}
```

---

## 11. 执行顺序与生命周期

### 11.1 请求处理管道

NestJS 的请求处理遵循以下管道顺序：

```
请求进入
  │
  ▼
[全局中间件] ──→ [路由中间件] ──→ [方法中间件]
  │
  ▼
[全局守卫] ──→ [控制器守卫] ──→ [方法守卫]
  │
  ▼
[全局拦截器（前置）] ──→ [控制器拦截器（前置）] ──→ [方法拦截器（前置）]
  │
  ▼
[参数管道] ──→ [方法执行]
  │
  ▼
[方法拦截器（后置）] ──→ [控制器拦截器（后置）] ──→ [全局拦截器（后置）]
  │
  ▼
[全局过滤器] ──→ [控制器过滤器] ──→ [方法过滤器]（仅在异常时）
  │
  ▼
响应返回
```

> **💡 提示**：理解这个执行顺序对于调试 NestJS 应用非常重要。守卫在中间件之后执行，拦截器环绕在方法执行前后，过滤器只在异常时触发。

### 11.2 生命周期钩子

```typescript
import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  BeforeApplicationShutdown,
} from '@nestjs/common';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    console.log('Module initialized - connecting to database...');
    await this.connect();
  }

  async onModuleDestroy() {
    console.log('Module destroyed - disconnecting from database...');
    await this.disconnect();
  }
}

// 应用级钩子
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 应用启动完成
  app.enableShutdownHooks();

  await app.listen(3000);
}
```

---

## 12. 常见错误

### 12.1 忘记导出提供者

```typescript
// 错误：没有导出 UserService
@Module({
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}

// 正确：导出供其他模块使用
@Module({
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
```

### 12.2 循环依赖

```typescript
// 错误：循环依赖
// A 依赖 B，B 依赖 A

// 解决方案：使用 forwardRef
import { forwardRef, Inject } from '@nestjs/common';

@Injectable()
export class AService {
  constructor(@Inject(forwardRef(() => BService)) private bService: BService) {}
}

@Injectable()
export class BService {
  constructor(@Inject(forwardRef(() => AService)) private aService: AService) {}
}
```

### 12.3 忘记注册模块

```typescript
// 错误：没有在 AppModule 中注册 UserModule
@Module({
  imports: [],
})
export class AppModule {}

// 正确：注册 UserModule
@Module({
  imports: [UserModule],
})
export class AppModule {}
```

---

## 13. 最佳实践

### 13.1 模块划分原则

| 原则                    | 说明                                           |
| ----------------------- | ---------------------------------------------- |
| 按领域划分              | 每个模块对应一个业务领域（如用户、订单、支付） |
| 单一职责                | 每个模块只负责一个功能领域                     |
| 模块间通过 exports 通信 | 避免跨模块直接引用内部实现                     |
| 共享模块抽取            | 多个模块共用的服务放到 `SharedModule`          |

### 13.2 请求作用域使用场景

```typescript
// ✅ 使用 REQUEST 作用域的场景：
// - 需要存储请求级别的数据（如当前用户信息）
// - 需要在多个服务间共享请求上下文
// - 避免单例状态污染

@Injectable({ scope: Scope.REQUEST })
export class RequestContextService {
  private userId: string;

  setUserId(userId: string) {
    this.userId = userId;
  }

  getUserId(): string {
    return this.userId;
  }
}

// ⚠️ 注意：REQUEST 作用域的服务无法被单例服务注入
// 如果需要在单例服务中获取请求上下文，考虑使用 AsyncLocalStorage
```

### 13.3 全局配置管理

```typescript
// 使用 @nestjs/config 管理配置
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      expandVariables: true,
    }),
  ],
})
export class AppModule {}

// 在服务中使用
@Injectable()
export class AppService {
  constructor(private configService: ConfigService) {}

  getPort(): number {
    return this.configService.get<number>('PORT', 3000);
  }

  getDatabaseUrl(): string {
    return this.configService.get<string>('DATABASE_URL');
  }
}
```

### 13.4 生产项目结构

```
src/
├── main.ts                          # 应用入口
├── app.module.ts                    # 根模块
├── common/                          # 公共模块
│   ├── decorators/                  # 自定义装饰器
│   ├── filters/                     # 全局过滤器
│   ├── guards/                      # 全局守卫
│   ├── interceptors/                # 全局拦截器
│   ├── pipes/                       # 全局管道
│   └── dto/                         # 通用 DTO
├── config/                          # 配置
│   ├── database.config.ts
│   └── app.config.ts
├── modules/                         # 业务模块
│   ├── user/
│   │   ├── user.module.ts
│   │   ├── user.controller.ts
│   │   ├── user.service.ts
│   │   ├── user.entity.ts
│   │   └── dto/
│   ├── auth/
│   └── order/
└── shared/                          # 共享模块
    └── shared.module.ts
```

---

## 14. 面试题

### Q1: NestJS 的核心组件有哪些？

**A**: 控制器（Controller）、服务（Service）、模块（Module）、中间件（Middleware）、守卫（Guard）、拦截器（Interceptor）、过滤器（Filter）、管道（Pipe）。

### Q2: 什么是依赖注入？NestJS 如何实现？

**A**: 依赖注入是一种设计模式，允许类从外部获取依赖，而不是自己创建。NestJS 使用 TypeScript 的装饰器和反射来实现依赖注入。

### Q3: 中间件、守卫、拦截器、过滤器有什么区别？

**A**:

- 中间件：处理请求和响应对象
- 守卫：控制访问权限
- 拦截器：处理请求前后的数据转换
- 过滤器：处理异常

### Q4: 如何处理全局异常？

**A**: 使用全局异常过滤器，通过 `app.useGlobalFilters()` 注册。

---

## 📚 推荐资源

- [NestJS 官方文档](https://docs.nestjs.com/)
- [NestJS GitHub](https://github.com/nestjs/nest)
- [NestJS 示例项目](https://github.com/nestjs/nest/tree/master/sample)

---

## 🔗 下一章

[07-数据库.md](./07-数据库.md)
