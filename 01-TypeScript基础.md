# 第 1 章：TypeScript 基础

## 🎯 学习目标

- 掌握 TypeScript 核心类型系统
- 理解接口、类、泛型等概念
- 掌握函数类型和类型推断
- 理解类型断言和类型守卫

---

## 1. 类型系统基础

### 1.1 基本类型

```typescript
// 字符串
const name: string = 'Alice';

// 数字
const age: number = 25;

// 布尔值
const isActive: boolean = true;

// 空值
const voidValue: void = undefined;

// 空类型
const nullValue: null = null;

// 未定义
const undefinedValue: undefined = undefined;

// 任意类型（不推荐使用）
const anyValue: any = 'hello';

// unknown 类型（类型安全的 any，使用前必须收窄）
const unknownValue: unknown = 'hello';
// unknownValue.toUpperCase(); // 错误：使用前必须类型收窄
if (typeof unknownValue === 'string') {
  console.log(unknownValue.toUpperCase()); // OK
}

// bigint 大整数（ES2020）
const bigNumber: bigint = 100n;

// symbol 唯一标识符
const uniqueId: symbol = Symbol('id');
```

### 1.1.1 原始类型 vs 包装对象类型

TypeScript 中存在两套看起来相似但本质不同的类型：**小写原始类型** 和 **大写包装对象类型**。

```typescript
// ✅ 推荐：使用小写原始类型
const name: string = 'Alice';
const age: number = 25;
const isActive: boolean = true;

// ❌ 不推荐：使用大写包装对象类型
const name2: String = 'Alice';
const age2: Number = 25;
const isActive2: Boolean = true;
```

两者的核心区别：

|                 | 原始类型（小写）                      | 包装对象类型（大写） |
| --------------- | ------------------------------------- | -------------------- |
| 类型含义        | 原始值                                | 包装对象             |
| `typeof` 结果   | `"string"` / `"number"` / `"boolean"` | `"object"`           |
| 存储方式        | 直接存值                              | 存对象引用           |
| 内存效率        | 更高                                  | 更低                 |
| TypeScript 推荐 | ✅ 始终使用                           | ❌ 避免使用          |

TypeScript 允许将原始类型赋值给包装类型（如 `String = 'hello'`），因为包装类型是原始类型的**超类型**。但反向赋值不允许：

```typescript
let s: String = 'hello'; // ✅ 允许（原始类型 → 包装类型）
let s2: string = new String('hello'); // ❌ 报错（包装类型 → 原始类型）
```

> **⚠️ 注意**：在实际开发中**永远使用小写的原始类型** `string`、`number`、`boolean`。使用大写的 `String`、`Number`、`Boolean` 会导致 `typeof` 检测返回 `"object"`、`JSON.stringify` 行为异常等问题。TypeScript 社区统一约定使用小写原始类型。

### 1.2 数组类型

```typescript
// 方式一：类型 + 方括号
const numbers: number[] = [1, 2, 3];
const strings: string[] = ['a', 'b', 'c'];

// 方式二：泛型数组
const numbers2: Array<number> = [1, 2, 3];
const strings2: Array<string> = ['a', 'b', 'c'];

// 多维数组
const matrix: number[][] = [
  [1, 2],
  [3, 4],
];
```

### 1.3 元组类型

```typescript
// 固定长度和类型的数组
const user: [string, number, boolean] = ['Alice', 25, true];

// 访问元素
console.log(user[0]); // 'Alice'
console.log(user[1]); // 25

// 解构
const [name, age, isActive] = user;
```

### 1.4 枚举类型

```typescript
// 数字枚举
enum Color {
  Red, // 0
  Green, // 1
  Blue, // 2
}

const color: Color = Color.Green;
console.log(color); // 1

// 反向映射：数字枚举自动生成反向映射
console.log(Color[0]); // 'Red'
console.log(Color['Green']); // 1

// 字符串枚举
enum Direction {
  Up = 'UP',
  Down = 'DOWN',
  Left = 'LEFT',
  Right = 'RIGHT',
}

const dir: Direction = Direction.Up;
console.log(dir); // 'UP'

// 常量枚举（编译时会被内联，不生成额外代码）
const enum Status {
  Active = 1,
  Inactive = 0,
}

const status: Status = Status.Active;
console.log(status); // 1（直接内联为字面量值）
```

> **⚠️ 注意**：`const enum` 不会生成运行时代码，因此无法进行反向映射。如果需要反向映射功能，请使用普通 `enum`。另外，字符串枚举不支持反向映射（因为 TS 不生成反向查找表）。

### 1.5 never 类型

```typescript
// never 表示永远不会返回的值
function throwError(message: string): never {
  throw new Error(message);
}

function infiniteLoop(): never {
  while (true) {
    // ...
  }
}
```

### 1.6 类型别名

```typescript
// 使用 type 关键字定义类型别名
type ID = number | string;
type Callback = (data: string) => void;
type Point = { x: number; y: number };

// 使用类型别名
const userId: ID = 123;
const callback: Callback = (data) => console.log(data);
const point: Point = { x: 10, y: 20 };

// 类型别名与接口的区别：
// - type 可以定义联合类型、交叉类型、元组等
// - interface 支持声明合并（同名接口会自动合并）
// - interface 可以被 implements 和 extends
// - 优先使用 interface 描述对象结构，type 描述联合/交叉类型
```

### 1.7 字面量类型

```typescript
// 字符串字面量类型
type Direction = 'up' | 'down' | 'left' | 'right';
const move: Direction = 'up'; // 只能是这四个值之一

// 数字字面量类型
type Dice = 1 | 2 | 3 | 4 | 5 | 6;
const roll: Dice = 3;

// 布尔字面量类型
type Truthy = true;
const flag: Truthy = true;

// 对象字面量类型（配合 as const 使用效果更佳）
const config = {
  env: 'production',
  port: 3000,
} as const;
// config 的类型为 { readonly env: 'production'; readonly port: 3000 }
```

---

## 2. 接口

### 2.1 基本接口

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  age?: number; // 可选属性
}

const user: User = {
  id: 1,
  name: 'Alice',
  email: 'alice@example.com',
  // age 是可选的，可以不提供
};
```

### 2.2 只读属性

```typescript
interface Point {
  readonly x: number;
  readonly y: number;
}

const point: Point = { x: 10, y: 20 };
point.x = 30; // 错误：无法为只读属性赋值
```

### 2.3 接口继承

```typescript
interface Person {
  name: string;
  age: number;
}

interface Employee extends Person {
  id: number;
  department: string;
}

const employee: Employee = {
  id: 1,
  name: 'Alice',
  age: 25,
  department: 'Engineering',
};
```

### 2.4 函数接口

```typescript
interface GreetFunction {
  (name: string): string;
}

const greet: GreetFunction = (name) => {
  return `Hello, ${name}!`;
};

console.log(greet('TypeScript')); // 'Hello, TypeScript!'
```

### 2.5 索引签名

```typescript
interface Dictionary {
  [key: string]: number;
}

const dict: Dictionary = {
  a: 1,
  b: 2,
  c: 3,
};

console.log(dict['a']); // 1
```

---

## 3. 类

### 3.1 基本类

```typescript
class Person {
  // 属性
  name: string;
  age: number;

  // 构造函数
  constructor(name: string, age: number) {
    this.name = name;
    this.age = age;
  }

  // 方法
  greet(): string {
    return `Hello, my name is ${this.name}`;
  }
}

// 创建实例
const person = new Person('Alice', 25);
console.log(person.greet()); // 'Hello, my name is Alice'
```

### 3.2 访问修饰符

```typescript
class Person {
  public name: string; // 公共（默认）
  private age: number; // 私有
  protected email: string; // 受保护

  constructor(name: string, age: number, email: string) {
    this.name = name;
    this.age = age;
    this.email = email;
  }

  getAge(): number {
    return this.age; // 可以在类内部访问私有属性
  }
}

const person = new Person('Alice', 25, 'alice@example.com');
console.log(person.name); // OK
console.log(person.age); // 错误：age 是私有属性
console.log(person.getAge()); // OK
```

### 3.3 继承

```typescript
class Employee extends Person {
  private id: number;

  constructor(name: string, age: number, email: string, id: number) {
    super(name, age, email); // 调用父类构造函数
    this.id = id;
  }

  getEmail(): string {
    return this.email; // 可以访问受保护属性
  }
}

const employee = new Employee('Bob', 30, 'bob@example.com', 1);
console.log(employee.name); // OK
console.log(employee.getEmail()); // OK
```

### 3.4 静态属性和方法

```typescript
class MathUtil {
  static PI: number = 3.14159;

  static calculateArea(radius: number): number {
    return this.PI * radius * radius;
  }
}

console.log(MathUtil.PI); // 3.14159
console.log(MathUtil.calculateArea(5)); // 78.53975
```

### 3.5 抽象类

```typescript
abstract class Shape {
  abstract getArea(): number;
  abstract getPerimeter(): number;
}

class Circle extends Shape {
  constructor(private radius: number) {
    super();
  }

  getArea(): number {
    return Math.PI * this.radius * this.radius;
  }

  getPerimeter(): number {
    return 2 * Math.PI * this.radius;
  }
}

const circle = new Circle(5);
console.log(circle.getArea()); // 78.5398...
```

---

## 4. 函数

### 4.1 函数声明

```typescript
function add(a: number, b: number): number {
  return a + b;
}

console.log(add(1, 2)); // 3
```

### 4.2 函数表达式

```typescript
const subtract = function (a: number, b: number): number {
  return a - b;
};

console.log(subtract(5, 3)); // 2
```

### 4.3 箭头函数

```typescript
const multiply = (a: number, b: number): number => a * b;

console.log(multiply(3, 4)); // 12
```

### 4.4 默认参数

```typescript
function greet(name: string = 'Guest'): string {
  return `Hello, ${name}!`;
}

console.log(greet()); // 'Hello, Guest!'
console.log(greet('Alice')); // 'Hello, Alice!'
```

### 4.5 可选参数

```typescript
function createUser(name: string, age?: number): string {
  if (age) {
    return `${name} is ${age} years old`;
  }
  return `${name} has no age specified`;
}

console.log(createUser('Alice')); // 'Alice has no age specified'
console.log(createUser('Bob', 25)); // 'Bob is 25 years old'
```

### 4.6 剩余参数

```typescript
function sum(...numbers: number[]): number {
  return numbers.reduce((acc, curr) => acc + curr, 0);
}

console.log(sum(1, 2, 3)); // 6
console.log(sum(1, 2, 3, 4, 5)); // 15
```

### 4.7 函数重载

```typescript
function format(value: string): string;
function format(value: number): string;
function format(value: boolean): string;
function format(value: string | number | boolean): string {
  return String(value);
}

console.log(format('hello')); // 'hello'
console.log(format(123)); // '123'
console.log(format(true)); // 'true'
```

---

## 5. 泛型

### 5.1 泛型函数

```typescript
function identity<T>(arg: T): T {
  return arg;
}

// 使用方式一：明确指定类型
const num = identity<number>(42);
const str = identity<string>('hello');

// 使用方式二：类型推断
const num2 = identity(42);
const str2 = identity('hello');
```

### 5.2 泛型数组

```typescript
function getFirstElement<T>(arr: T[]): T {
  return arr[0];
}

const numbers = [1, 2, 3];
const firstNum = getFirstElement(numbers); // number

const strings = ['a', 'b', 'c'];
const firstStr = getFirstElement(strings); // string
```

### 5.3 泛型接口

```typescript
interface Container<T> {
  value: T;
  getValue(): T;
}

const numberContainer: Container<number> = {
  value: 42,
  getValue() {
    return this.value;
  },
};

console.log(numberContainer.getValue()); // 42
```

### 5.4 泛型类

```typescript
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }
}

const numberStack = new Stack<number>();
numberStack.push(1);
numberStack.push(2);
console.log(numberStack.pop()); // 2

const stringStack = new Stack<string>();
stringStack.push('a');
stringStack.push('b');
console.log(stringStack.peek()); // 'b'
```

### 5.5 泛型约束

```typescript
interface Lengthwise {
  length: number;
}

function logLength<T extends Lengthwise>(arg: T): T {
  console.log(arg.length);
  return arg;
}

logLength('hello'); // 5
logLength([1, 2, 3]); // 3
logLength({ length: 10, value: 'test' }); // 10
```

---

## 6. 类型推断

### 6.1 基础推断

```typescript
// 变量类型推断
let x = 10; // x 被推断为 number 类型
x = 'hello'; // 错误：不能将 string 赋值给 number

// 函数返回值推断
function add(a: number, b: number) {
  return a + b; // 返回值被推断为 number
}

// 对象类型推断
const user = {
  name: 'Alice',
  age: 25,
};
// user 被推断为 { name: string; age: number }
```

### 6.2 上下文推断

```typescript
// 赋值时的推断
const names: string[] = ['Alice', 'Bob', 'Charlie'];

// 函数参数推断
const numbers = [1, 2, 3];
const doubled = numbers.map((num) => num * 2); // num 被推断为 number
```

---

## 7. 类型断言

### 7.1 as 语法

```typescript
const input = document.getElementById('input') as HTMLInputElement;
input.value = 'Hello'; // 类型安全
```

### 7.2 尖括号语法

```typescript
const input = <HTMLInputElement>document.getElementById('input');
input.value = 'Hello';
```

### 7.3 非空断言

```typescript
function getLength(str: string | null): number {
  return str!.length; // 断言 str 不为 null
}

console.log(getLength('hello')); // 5
```

### 7.4 类型断言的危险

```typescript
const value: string = '123';
const num = value as unknown as number; // 双重断言
console.log(num + 1); // 124（运行时可能出错）
```

### 7.5 as const 断言

```typescript
// as const 将可变类型推断为字面量类型，并将所有属性变为只读
const status = 'active' as const; // 类型为 'active' 而非 string

const response = {
  code: 200,
  message: 'OK',
} as const;
// 类型为 { readonly code: 200; readonly message: 'OK' }

// 常见用途：避免数组被推断为可变联合类型
const directions = ['up', 'down', 'left', 'right'] as const;
// 类型为 readonly ['up', 'down', 'left', 'right']
// 而非 string[]
```

---

## 8. 类型守卫

### 8.1 typeof 类型守卫

```typescript
function printValue(value: string | number) {
  if (typeof value === 'string') {
    console.log(value.toUpperCase()); // value 是 string 类型
  } else {
    console.log(value.toFixed(2)); // value 是 number 类型
  }
}

printValue('hello'); // 'HELLO'
printValue(3.14159); // '3.14'
```

### 8.2 instanceof 类型守卫

```typescript
class Dog {
  bark() {
    console.log('Woof!');
  }
}

class Cat {
  meow() {
    console.log('Meow!');
  }
}

function makeSound(animal: Dog | Cat) {
  if (animal instanceof Dog) {
    animal.bark(); // animal 是 Dog 类型
  } else {
    animal.meow(); // animal 是 Cat 类型
  }
}

makeSound(new Dog()); // 'Woof!'
makeSound(new Cat()); // 'Meow!'
```

### 8.3 自定义类型守卫

```typescript
interface Fish {
  swim(): void;
  hasGills: boolean;
}

interface Bird {
  fly(): void;
  hasWings: boolean;
}

function isFish(pet: Fish | Bird): pet is Fish {
  return (pet as Fish).hasGills !== undefined;
}

function move(pet: Fish | Bird) {
  if (isFish(pet)) {
    pet.swim(); // pet 是 Fish 类型
  } else {
    pet.fly(); // pet 是 Bird 类型
  }
}
```

---

## 9. 联合类型与交叉类型

### 9.1 联合类型

```typescript
type StringOrNumber = string | number;

function formatValue(value: StringOrNumber): string {
  if (typeof value === 'string') {
    return value.toUpperCase();
  }
  return value.toString();
}

console.log(formatValue('hello')); // 'HELLO'
console.log(formatValue(123)); // '123'
```

### 9.2 交叉类型

```typescript
interface Name {
  name: string;
}

interface Age {
  age: number;
}

type Person = Name & Age;

const person: Person = {
  name: 'Alice',
  age: 25,
};
```

---

## 10. 可选链与空值合并

### 10.1 可选链 `?.`

```typescript
interface User {
  name: string;
  address?: {
    city: string;
    street?: string;
  };
}

const user: User = { name: 'Alice' };

// 可选链：安全访问嵌套属性，遇到 null/undefined 返回 undefined 而非报错
const city = user?.address?.city; // undefined（不会报错）

// 等价于
const city2 = user && user.address ? user.address.city : undefined;

// 可选方法调用
interface API {
  getData?(): string;
}
const api: API = {};
const data = api.getData?.(); // undefined
```

### 10.2 空值合并 `??`

```typescript
// ?? 只在左侧为 null 或 undefined 时返回右侧值
const value: string | null = null;
const result = value ?? 'default'; // 'default'

// 与 || 的区别：|| 会对所有 falsy 值（0、''、false、null、undefined）生效
const count: number = 0;
console.log(count || 10); // 10（0 是 falsy）
console.log(count ?? 10); // 0（0 不是 null/undefined）

// 常见组合用法
const config = {
  timeout: 0,
  retries: undefined,
};
const timeout = config.timeout ?? 3000; // 0
const retries = config.retries ?? 3; // 3
```

---

## 11. satisfies 操作符

`satisfies` 是 TypeScript 4.9 引入的操作符，用于在保留字面量类型推断的同时验证表达式是否满足特定类型。

### 11.1 基本用法

```typescript
type Colors = 'red' | 'green' | 'blue';
type ColorMap = Record<string, Colors>;

// 使用 satisfies：键名类型保留，值类型校验
const colorMap = {
  red: 'red',
  green: 'green',
  blue: 'blue',
} satisfies ColorMap;

// 对比：使用普通类型注解会丢失字面量类型
const colorMap2: ColorMap = {
  red: 'red',
  green: 'green',
  blue: 'blue',
};

// colorMap.red 的类型为 'red'（字面量类型，保留）
// colorMap2.red 的类型为 Colors（宽泛类型，丢失）
```

### 11.2 与 satisfies 配合使用

```typescript
// 配合 as const 实现完全只读 + 类型校验
const config = {
  api: {
    url: 'https://api.example.com',
    timeout: 5000,
  },
  features: {
    darkMode: true,
    notifications: false,
  },
} as const satisfies Record<string, unknown>;

// 保留精确类型的同时，确保结构符合预期
```

> **💡 提示**：`satisfies` 的核心价值在于"验证但不拓宽类型"。当你需要确保一个对象符合某个类型约束，同时又希望 TypeScript 保留最精确的类型推断时，`satisfies` 是最佳选择。

---

## 12. 模块系统

### 12.1 导出模块

```typescript
// math.ts
export const PI = 3.14159;

export function add(a: number, b: number): number {
  return a + b;
}

export class Calculator {
  multiply(a: number, b: number): number {
    return a * b;
  }
}

export type Point = {
  x: number;
  y: number;
};
```

### 12.2 导入模块

```typescript
// main.ts
import { PI, add, Calculator, Point } from './math';

console.log(PI); // 3.14159
console.log(add(1, 2)); // 3

const calculator = new Calculator();
console.log(calculator.multiply(3, 4)); // 12

const point: Point = { x: 10, y: 20 };
```

### 12.3 默认导出

```typescript
// utils.ts
export default function greet(name: string): string {
  return `Hello, ${name}!`;
}

// main.ts
import greet from './utils';
console.log(greet('Alice')); // 'Hello, Alice!'
```

---

## 12. 常见错误

### 12.1 忘记为属性提供类型

```typescript
// 错误：缺少类型声明
const user = {
  name: 'Alice',
  age: 25,
};

// 正确：明确类型
interface User {
  name: string;
  age: number;
}

const user: User = {
  name: 'Alice',
  age: 25,
};
```

### 12.2 忽略空值检查

```typescript
// 错误：可能为 null
const element = document.getElementById('my-element');
element.textContent = 'Hello'; // 错误

// 正确：空值检查
const element = document.getElementById('my-element');
if (element) {
  element.textContent = 'Hello';
}
```

### 12.3 滥用 any 类型

```typescript
// 错误：使用 any 失去类型检查
const value: any = 'hello';
value(); // 运行时错误

// 正确：使用具体类型
const value: string = 'hello';
```

---

## 13. 最佳实践

### 13.1 类型声明原则

| 场景            | 推荐做法                  | 示例                                                       |
| --------------- | ------------------------- | ---------------------------------------------------------- |
| 对象结构        | 优先使用 `interface`      | `interface User { ... }`                                   |
| 联合/交叉类型   | 使用 `type`               | `type ID = string \| number`                               |
| 函数参数/返回值 | 显式声明类型              | `function add(a: number, b: number): number`               |
| 变量            | 依赖类型推断              | `const name = 'Alice'` 而非 `const name: string = 'Alice'` |
| 第三方数据      | 使用 `unknown` + 类型守卫 | 避免使用 `any`                                             |

### 13.2 避免的陷阱

```typescript
// ❌ 避免：滥用 any
const data: any = fetchData();
data.unknownMethod(); // 无类型检查

// ✅ 推荐：使用 unknown + 类型收窄
const data: unknown = fetchData();
if (typeof data === 'object' && data !== null) {
  console.log(data); // 安全
}

// ❌ 避免：非空断言滥用
const element = document.getElementById('my-id')!;
element.value = 'test'; // 运行时可能为 null

// ✅ 推荐：可选链 + 空值合并
const value = document.getElementById('my-id')?.value ?? 'default';

// ❌ 避免：类型断言绕过检查
const num = value as unknown as number;

// ✅ 推荐：使用类型守卫
if (typeof value === 'number') {
  // value 是 number 类型
}
```

### 13.3 代码组织建议

1. **类型定义集中管理**：将公共类型放在 `types/` 目录
2. **接口优先**：对象结构优先使用 `interface`，便于扩展和声明合并
3. **严格模式**：始终开启 `strict: true`，享受完整类型检查
4. **避免 `any`**：用 `unknown` 代替 `any`，强制类型收窄
5. **善用 `satisfies`**：在需要类型约束但不丢失字面量类型时使用

---

## 14. 面试题

### Q1: 什么是类型推断？

**A**: TypeScript 会根据上下文自动推断变量、函数返回值等的类型，无需显式声明。

### Q2: interface 和 type 有什么区别？

**A**:

- interface 可以被 extends 和 implements
- type 可以使用联合类型、交叉类型
- interface 可以声明合并
- type 可以定义元组、联合类型等

### Q3: 什么是泛型？为什么需要泛型？

**A**: 泛型允许在定义函数、接口或类时不预先指定具体类型，而是在使用时再指定。这样可以编写更通用、可复用的代码，同时保持类型安全。

### Q4: 类型守卫的作用是什么？

**A**: 类型守卫是一种运行时检查，用于在特定作用域内缩小类型范围，使 TypeScript 能够进行更精确的类型推断。

### Q5: any 和 unknown 有什么区别？

**A**: 两者都接受任意类型，但 `any` 会放弃类型检查（可随意操作），而 `unknown` 是类型安全的——使用前必须先通过类型守卫或断言收窄类型，否则不允许执行任何操作。

### Q6: `??` 和 `||` 有什么区别？

**A**: `||` 会对所有 falsy 值（`0`、`''`、`false`、`null`、`undefined`、`NaN`）触发右侧值；`??` 仅在左侧为 `null` 或 `undefined` 时触发右侧值。因此当 `0` 或 `''` 是有效值时应使用 `??`。

### Q7: `as const` 的作用是什么？

**A**: `as const` 将类型从宽泛类型收窄为字面量类型，并将所有属性变为 `readonly`。例如 `{ env: 'production' }` 的类型从 `{ env: string }` 变为 `{ readonly env: 'production' }`。

---

## 📚 推荐资源

- [TypeScript 官方文档](https://www.typescriptlang.org/docs/)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)
- [TypeScript Playground](https://www.typescriptlang.org/play)

---

## 🔗 下一章

[02-TypeScript进阶.md](./02-TypeScript进阶.md)
