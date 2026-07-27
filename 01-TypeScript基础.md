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
```

### 1.2 数组类型

```typescript
// 方式一：类型 + 方括号
const numbers: number[] = [1, 2, 3];
const strings: string[] = ['a', 'b', 'c'];

// 方式二：泛型数组
const numbers2: Array<number> = [1, 2, 3];
const strings2: Array<string> = ['a', 'b', 'c'];

// 多维数组
const matrix: number[][] = [[1, 2], [3, 4]];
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
  Red,    // 0
  Green,  // 1
  Blue    // 2
}

const color: Color = Color.Green;
console.log(color); // 1

// 字符串枚举
enum Direction {
  Up = 'UP',
  Down = 'DOWN',
  Left = 'LEFT',
  Right = 'RIGHT'
}

const dir: Direction = Direction.Up;
console.log(dir); // 'UP'

// 常量枚举（编译时会被内联）
const enum Status {
  Active = 1,
  Inactive = 0
}

const status: Status = Status.Active;
```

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
  email: 'alice@example.com'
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
  department: 'Engineering'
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
  c: 3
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
  public name: string;    // 公共（默认）
  private age: number;    // 私有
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
console.log(person.age);  // 错误：age 是私有属性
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
const subtract = function(a: number, b: number): number {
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
  }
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
  age: 25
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
  age: 25
};
```

---

## 10. 模块系统

### 10.1 导出模块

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

### 10.2 导入模块

```typescript
// main.ts
import { PI, add, Calculator, Point } from './math';

console.log(PI); // 3.14159
console.log(add(1, 2)); // 3

const calculator = new Calculator();
console.log(calculator.multiply(3, 4)); // 12

const point: Point = { x: 10, y: 20 };
```

### 10.3 默认导出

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

## 11. 常见错误

### 11.1 忘记为属性提供类型

```typescript
// 错误：缺少类型声明
const user = {
  name: 'Alice',
  age: 25
};

// 正确：明确类型
interface User {
  name: string;
  age: number;
}

const user: User = {
  name: 'Alice',
  age: 25
};
```

### 11.2 忽略空值检查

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

### 11.3 滥用 any 类型

```typescript
// 错误：使用 any 失去类型检查
const value: any = 'hello';
value(); // 运行时错误

// 正确：使用具体类型
const value: string = 'hello';
```

---

## 12. 面试题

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

---

## 📚 推荐资源

- [TypeScript 官方文档](https://www.typescriptlang.org/docs/)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/)
- [TypeScript Playground](https://www.typescriptlang.org/play)

---

## 🔗 下一章

[02-TypeScript进阶.md](./02-TypeScript进阶.md)