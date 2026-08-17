# 第 2 章：TypeScript 进阶

## 🎯 学习目标

- 掌握高级类型操作
- 理解类型体操和条件类型
- 掌握装饰器和元编程
- 理解模块解析和路径别名
- 掌握声明文件编写

---

## 1. 高级类型

### 1.1 条件类型

```typescript
// 基础条件类型
type IsString<T> = T extends string ? true : false;

type A = IsString<string>; // true
type B = IsString<number>; // false
type C = IsString<boolean>; // false
```

### 1.2 条件类型推断

```typescript
// infer 关键字
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

function getUser() {
  return { name: 'Alice', age: 25 };
}

type User = ReturnType<typeof getUser>; // { name: string; age: number }
```

### 1.3 分布式条件类型

```typescript
type ToArray<T> = T extends any ? T[] : never;

type A = ToArray<string | number>; // string[] | number[]
```

### 1.4 内置条件类型

```typescript
// Exclude<T, U> - 从 T 中排除 U
type A = Exclude<string | number | boolean, string>; // number | boolean

// Extract<T, U> - 从 T 中提取 U
type B = Extract<string | number | boolean, string>; // string

// NonNullable<T> - 排除 null 和 undefined
type C = NonNullable<string | null | undefined>; // string

// ReturnType<T> - 获取函数返回类型
type D = ReturnType<() => string>; // string

// Parameters<T> - 获取函数参数类型
type E = Parameters<(a: number, b: string) => void>; // [number, string]
```

---

## 2. 类型体操

### 2.1 映射类型

```typescript
// 基础映射类型
type Readonly<T> = {
  readonly [P in keyof T]: T[P];
};

type Partial<T> = {
  [P in keyof T]?: T[P];
};

interface User {
  name: string;
  age: number;
}

type ReadonlyUser = Readonly<User>;
type PartialUser = Partial<User>;
```

### 2.2 映射类型修饰符

```typescript
// 移除 readonly
type Mutable<T> = {
  -readonly [P in keyof T]: T[P];
};

// 移除可选
type Required<T> = {
  [P in keyof T]-?: T[P];
};

interface PartialUser {
  name?: string;
  age?: number;
}

type RequiredUser = Required<PartialUser>; // { name: string; age: number }
```

### 2.3 键重映射

```typescript
// 使用 as 进行键重映射
type Getters<T> = {
  [P in keyof T as `get${Capitalize<string & P>}`]: () => T[P];
};

interface User {
  name: string;
  age: number;
}

type UserGetters = Getters<User>;
// { getName: () => string; getAge: () => number }
```

### 2.4 模板字面量类型

```typescript
type Color = 'red' | 'green' | 'blue';
type Size = 'small' | 'medium' | 'large';

// 组合类型
type ColorSize = `${Color}-${Size}`;
// 'red-small' | 'red-medium' | 'red-large' | 'green-small' | ...

// 内置字符串操作类型
type UppercaseColor = Uppercase<Color>; // 'RED' | 'GREEN' | 'BLUE'
type LowercaseColor = Lowercase<UppercaseColor>; // 'red' | 'green' | 'blue'
type CapitalizeColor = Capitalize<Color>; // 'Red' | 'Green' | 'Blue'
type UncapitalizeColor = Uncapitalize<CapitalizeColor>; // 'red' | 'green' | 'blue'
```

### 2.5 类型体操实战

```typescript
// 深度只读
type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

interface User {
  name: string;
  address: {
    city: string;
    street: string;
  };
}

type DeepReadonlyUser = DeepReadonly<User>;

// 提取对象的值类型
type Values<T> = T[keyof T];

type UserValues = Values<User>; // string | { city: string; street: string }

// Pick 和 Omit 的实现
type MyPick<T, K extends keyof T> = {
  [P in K]: T[P];
};

type MyOmit<T, K extends keyof T> = {
  [P in Exclude<keyof T, K>]: T[P];
};

type UserName = MyPick<User, 'name'>; // { name: string }
type UserWithoutName = MyOmit<User, 'name'>; // { address: { ... } }
```

---

## 3. 装饰器

### 3.1 启用装饰器

在 `tsconfig.json` 中启用：

```json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

### 3.2 类装饰器

```typescript
function sealed(constructor: Function) {
  Object.seal(constructor);
  Object.seal(constructor.prototype);
}

@sealed
class Greeter {
  greeting: string;
  constructor(message: string) {
    this.greeting = message;
  }
  greet() {
    return `Hello, ${this.greeting}`;
  }
}
```

### 3.3 属性装饰器

```typescript
function format(formatString: string) {
  return function (target: any, propertyKey: string) {
    let value: string;

    const getter = function () {
      return value;
    };

    const setter = function (newVal: string) {
      value = formatString.replace('{value}', newVal);
    };

    Object.defineProperty(target, propertyKey, {
      get: getter,
      set: setter,
      enumerable: true,
      configurable: true,
    });
  };
}

class User {
  @format('User: {value}')
  name: string;

  constructor(name: string) {
    this.name = name;
  }
}

const user = new User('Alice');
console.log(user.name); // 'User: Alice'
```

### 3.4 方法装饰器

```typescript
function log(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value;

  descriptor.value = function (...args: any[]) {
    console.log(`Calling ${propertyKey} with args:`, args);
    const result = originalMethod.apply(this, args);
    console.log(`Result:`, result);
    return result;
  };

  return descriptor;
}

class Calculator {
  @log
  add(a: number, b: number): number {
    return a + b;
  }
}

const calculator = new Calculator();
calculator.add(1, 2);
// Calling add with args: [1, 2]
// Result: 3
```

### 3.5 参数装饰器

```typescript
function validate(target: any, propertyKey: string, parameterIndex: number) {
  console.log(`Parameter ${parameterIndex} of ${propertyKey} is validated`);
}

class UserService {
  createUser(@validate name: string, @validate age: number) {
    console.log(`User ${name}, ${age} created`);
  }
}

const service = new UserService();
service.createUser('Alice', 25);
// Parameter 0 of createUser is validated
// Parameter 1 of createUser is validated
// User Alice, 25 created
```

---

## 4. 声明文件

### 4.1 模块声明

```typescript
// types.d.ts

// 声明模块
declare module '*.svg' {
  const content: string;
  export default content;
}

declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.json' {
  const content: { [key: string]: any };
  export default content;
}
```

### 4.2 全局声明

```typescript
// global.d.ts

// 扩展全局对象
interface Window {
  __APP_VERSION__: string;
  __ENV__: 'development' | 'production';
}

// 声明全局变量
declare const APP_VERSION: string;
declare const NODE_ENV: string;

// 声明全局函数
declare function formatDate(date: Date): string;
```

### 4.3 第三方库声明

```typescript
// jquery.d.ts

declare module 'jquery' {
  interface JQuery {
    text(content?: string): JQuery;
    html(content?: string): JQuery;
    on(event: string, handler: () => void): JQuery;
    // ...
  }

  function $(selector: string): JQuery;

  export = $;
}
```

### 4.4 扩展现有类型

```typescript
// extensions.d.ts

// 扩展 String 类型
interface String {
  capitalize(): string;
  truncate(length: number): string;
}

// 扩展 Array 类型
interface Array<T> {
  first(): T | undefined;
  last(): T | undefined;
}
```

---

## 5. 模块解析

### 5.1 模块解析策略

TypeScript 支持两种模块解析策略：

- **Classic**：旧版策略，主要用于 AMD/UMD
- **Node**：Node.js 模块解析策略（推荐）

```json
{
  "compilerOptions": {
    "moduleResolution": "node"
  }
}
```

### 5.2 路径别名配置

```json
{
  "compilerOptions": {
    "baseUrl": "./",
    "paths": {
      "@/*": ["src/*"],
      "@/utils/*": ["src/utils/*"],
      "@/services/*": ["src/services/*"]
    }
  }
}
```

使用路径别名：

```typescript
import { formatDate } from '@/utils/date';
import { UserService } from '@/services/user';
```

### 5.3 tsconfig-paths

```bash
npm install --save-dev tsconfig-paths
```

在 `package.json` 中配置：

```json
{
  "scripts": {
    "start": "ts-node -r tsconfig-paths/register src/index.ts"
  }
}
```

---

## 6. 类型兼容性

### 6.1 结构类型系统

TypeScript 使用结构类型系统，只要结构兼容就可以赋值：

```typescript
interface User {
  name: string;
}

interface Employee {
  name: string;
  id: number;
}

let user: User;
let employee: Employee = { name: 'Alice', id: 1 };

user = employee; // OK，Employee 包含 User 的所有属性
```

### 6.2 函数兼容性

```typescript
// 参数个数
type F1 = (a: number) => void;
type F2 = (a: number, b: string) => void;

let f1: F1;
let f2: F2;

f1 = f2; // 错误：F2 需要更多参数
f2 = f1; // OK：F1 可以赋值给 F2（忽略额外参数）

// 参数类型
type F3 = (a: string | number) => void;
type F4 = (a: string) => void;

let f3: F3;
let f4: F4;

f3 = f4; // OK：F4 的参数类型更具体
f4 = f3; // 错误：F3 的参数类型更宽泛
```

### 6.3 协变与逆变

```typescript
// 协变：子类型可以赋值给父类型
type Animal = { name: string };
type Dog = { name: string; bark(): void };

let animals: Animal[] = [];
let dogs: Dog[] = [];

animals = dogs; // OK：协变

// 逆变：父类型可以赋值给子类型（函数参数）
type AnimalHandler = (animal: Animal) => void;
type DogHandler = (dog: Dog) => void;

let animalHandler: AnimalHandler;
let dogHandler: DogHandler;

dogHandler = animalHandler; // OK：逆变
```

---

## 7. 高级泛型技巧

### 7.1 递归泛型

```typescript
// 深度展开
type DeepFlatten<T> = T extends Array<infer U> ? DeepFlatten<U> : T;

type A = DeepFlatten<number[][]>; // number
type B = DeepFlatten<number[][][]>; // number

// 递归读取属性
type Get<T, K extends string> = K extends `${infer First}.${infer Rest}`
  ? First extends keyof T
    ? Get<T[First], Rest>
    : never
  : K extends keyof T
    ? T[K]
    : never;

interface User {
  name: string;
  address: {
    city: string;
    street: {
      name: string;
    };
  };
}

type StreetName = Get<User, 'address.street.name'>; // string
```

### 7.2 条件类型优化

```typescript
// 类型收集
type CollectTypes<T> = T extends { type: infer U } ? U : never;

type Item1 = { type: 'a'; value: number };
type Item2 = { type: 'b'; value: string };
type Item3 = { type: 'c'; value: boolean };

type AllTypes = CollectTypes<Item1 | Item2 | Item3>; // 'a' | 'b' | 'c'

// 类型分发
type Distribute<T, U> = T extends any ? (U extends T ? never : U) : never;

type A = Distribute<number | string, number | string | boolean>; // boolean
```

### 7.3 可变元组类型

可变元组类型（Variadic Tuple Types）允许在元组类型中使用剩余参数进行灵活操作。

```typescript
// 可变元组类型：在类型层面操作元组
type Push<T extends any[], V> = [...T, V];
type Pop<T extends any[]> = T extends [...infer Rest, infer Last]
  ? Rest
  : never;
type Shift<T extends any[]> = T extends [infer First, ...infer Rest]
  ? Rest
  : never;
type Unshift<T extends any[], V> = [V, ...T];

type T1 = Push<[1, 2], 3>; // [1, 2, 3]
type T2 = Pop<[1, 2, 3]>; // [1, 2]
type T3 = Shift<[1, 2, 3]>; // [2, 3]
type T4 = Unshift<[1, 2], 0>; // [0, 1, 2]

// 反转元组类型
type Reverse<T extends any[]> = T extends [infer First, ...infer Rest]
  ? [...Reverse<Rest>, First]
  : [];

type Reversed = Reverse<[1, 2, 3]>; // [3, 2, 1]

// 连接两个元组
type Concat<A extends any[], B extends any[]> = [...A, ...B];
type Combined = Concat<[1, 2], ['a', 'b']>; // [1, 2, 'a', 'b']
```

> **💡 提示**：可变元组类型是 TypeScript 4.0 引入的特性，在函数重载、类型安全的数组操作等场景中非常有用。配合 `infer` 关键字可以实现强大的类型操作。

---

## 8. 编译优化

### 8.1 增量编译

```json
{
  "compilerOptions": {
    "incremental": true,
    "tsBuildInfoFile": "./node_modules/.cache/tsbuildinfo"
  }
}
```

启用增量编译后，TypeScript 会将之前的编译信息缓存到 `.tsbuildinfo` 文件中，后续编译仅处理变更的文件。

### 8.2 项目引用

```json
// tsconfig.json
{
  "compilerOptions": {
    "composite": true,
    "declaration": true
  },
  "references": [
    { "path": "./packages/shared" },
    { "path": "./packages/auth" },
    { "path": "./packages/api" }
  ]
}
```

项目引用允许将大型项目拆分为多个独立编译的子项目，显著提升编译速度。

### 8.3 编译速度优化

```json
{
  "compilerOptions": {
    "isolatedModules": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "skipLibCheck": true,
    "noEmit": true,
    "assumeChangesOnlyAffectDirectDependencies": true
  }
}
```

> **⚠️ 注意**：`skipLibCheck: true` 会跳过 `.d.ts` 类型声明文件的检查。这可以显著提升编译速度，但也意味着第三方库的类型错误不会被发现。仅在确认第三方库类型无误时使用。

### 8.4 构建工具集成

| 工具      | 特点                    | 适用场景       |
| --------- | ----------------------- | -------------- |
| `tsc`     | 官方编译器，零配置      | 小型项目       |
| `ts-node` | 直接运行 TS 文件        | 开发/脚本      |
| `tsup`    | 基于 esbuild 的打包器   | 库/工具发布    |
| `vite`    | 基于 esbuild 的构建工具 | Web 应用       |
| `Babel`   | 插件化编译              | 自定义转换需求 |

---

## 9. 常见错误

### 9.1 装饰器与继承问题

```typescript
// 问题：装饰器在继承时可能不生效

function log(target: any, methodName: string, descriptor: PropertyDescriptor) {
  const original = descriptor.value;
  descriptor.value = function () {
    console.log('Before');
    const result = original.apply(this, arguments);
    console.log('After');
    return result;
  };
}

class Base {
  @log
  greet() {
    console.log('Hello');
  }
}

class Derived extends Base {
  greet() {
    // 装饰器不会自动应用到覆盖的方法
    super.greet();
    console.log('World');
  }
}

// 解决方案：确保在派生类中也应用装饰器
```

### 9.2 类型体操过度使用

```typescript
// 问题：复杂的类型体操会降低代码可读性

// 避免：过度复杂的类型
type ComplexType<T> = T extends { a: infer A }
  ? A extends string
    ? { value: A }
    : { value: number }
  : never;

// 推荐：使用更清晰的方式
type SimpleType<T> = {
  value: T extends { a: string } ? string : number;
};
```

---

## 10. 最佳实践

### 10.1 装饰器使用场景

装饰器在以下场景中特别有价值：

| 场景     | 示例               | 说明                         |
| -------- | ------------------ | ---------------------------- |
| 日志记录 | `@log`             | 自动记录方法调用参数和返回值 |
| 权限校验 | `@Roles('admin')`  | 在方法执行前检查用户角色     |
| 缓存     | `@Cache(60)`       | 缓存方法返回值，避免重复计算 |
| 参数验证 | `@Validate()`      | 自动验证方法参数是否符合预期 |
| 事务管理 | `@Transactional()` | 确保方法在数据库事务中执行   |

> **💡 提示**：NestJS 框架大量使用装饰器实现路由、依赖注入、守卫、拦截器等功能。学习装饰器是掌握 NestJS 的基础。

### 10.2 类型体操的度

```typescript
// ✅ 合理使用：工具类型库
type Nullable<T> = T | null;
type Optional<T, K extends keyof T = keyof T> = Omit<T, K> &
  Partial<Pick<T, K>>;

// ❌ 过度使用：复杂类型映射影响可读性
// 如果类型超过 3 层嵌套或逻辑过于复杂，考虑使用简单的类型断言替代
```

**判断标准**：

- 类型是否在多处复用？→ 适合抽象为工具类型
- 类型逻辑是否易于理解？→ 保持简洁
- 类型是否影响运行时性能？→ 类型操作仅在编译时进行，不影响运行时

### 10.3 模块解析最佳实践

```json
// 推荐的路径别名配置
{
  "compilerOptions": {
    "baseUrl": "./src",
    "paths": {
      "@config/*": ["config/*"],
      "@models/*": ["models/*"],
      "@services/*": ["services/*"],
      "@utils/*": ["utils/*"],
      "@types/*": ["types/*"]
    }
  }
}
```

**配套运行时配置**（确保编译和运行时路径一致）：

- Node.js 环境：使用 `tsconfig-paths` 注册
- Vite 环境：使用 `vite-tsconfig-paths` 插件
- NestJS 环境：使用 `@nestjs/config` + `paths` 配置

### 10.4 声明文件编写规范

1. **优先使用 `@types/xxx`**：大多数流行库都有官方类型声明
2. **模块化声明**：每个库一个 `.d.ts` 文件，放在 `types/` 目录
3. **精确类型**：避免使用 `any`，尽可能提供精确的类型定义
4. **版本对应**：确保类型声明与库版本匹配

---

## 11. 面试题

### Q1: 什么是条件类型？如何使用 infer？

**A**: 条件类型允许根据类型关系选择不同的类型。`infer` 关键字用于在条件类型中推断类型，并将其保存为变量。

### Q2: 什么是映射类型？请举例说明。

**A**: 映射类型允许基于现有类型创建新类型。例如 `Readonly<T>` 和 `Partial<T>` 都是映射类型。

### Q3: 装饰器有哪些类型？它们的作用是什么？

**A**: 装饰器有四种类型：

- 类装饰器：修饰类
- 属性装饰器：修饰属性
- 方法装饰器：修饰方法
- 参数装饰器：修饰参数

### Q4: 什么是模块解析？TypeScript 支持哪些策略？

**A**: 模块解析是指 TypeScript 如何查找和加载模块。支持两种策略：Classic 和 Node。Node 策略与 Node.js 的模块解析行为一致，是推荐的方式。

---

## 📚 推荐资源

- [TypeScript 高级类型](https://www.typescriptlang.org/docs/handbook/advanced-types.html)
- [TypeScript 装饰器](https://www.typescriptlang.org/docs/handbook/decorators.html)
- [type-challenges](https://github.com/type-challenges/type-challenges)

---

## 🔗 下一章

[03-Node.js基础.md](./03-Node.js基础.md)
