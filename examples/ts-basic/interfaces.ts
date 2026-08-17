// TypeScript 接口示例

// 1. 基础接口
interface Person {
  name: string;
  age: number;
}

function greet(person: Person): void {
  console.log(`你好, ${person.name}! 你今年 ${person.age} 岁。`);
}

const person: Person = {
  name: '张三',
  age: 25,
};

greet(person);

// 2. 可选属性
interface User {
  id: number;
  name: string;
  email?: string; // 可选属性
}

const user1: User = { id: 1, name: '李四' };
const user2: User = { id: 2, name: '王五', email: 'wangwu@example.com' };

console.log('用户1:', user1);
console.log('用户2:', user2);

// 3. 只读属性
interface Point {
  readonly x: number;
  readonly y: number;
}

const point: Point = { x: 10, y: 20 };
// point.x = 30; // 错误：无法分配到 "x"，因为它是只读属性

console.log('点坐标:', point);

// 4. 接口继承
interface Animal {
  name: string;
}

interface Dog extends Animal {
  breed: string;
}

const dog: Dog = {
  name: '旺财',
  breed: '金毛',
};

console.log('狗:', dog);

// 5. 函数接口
interface Calculator {
  (a: number, b: number): number;
}

const add: Calculator = (a, b) => a + b;
const multiply: Calculator = (a, b) => a * b;

console.log('加法:', add(2, 3));
console.log('乘法:', multiply(2, 3));

// 6. 索引签名
interface Dictionary {
  [key: string]: string;
}

const dict: Dictionary = {
  name: '张三',
  age: '25',
  city: '北京',
};

console.log('字典:', dict);

// 7. 类实现接口
interface Shape {
  area(): number;
}

class Circle implements Shape {
  constructor(private radius: number) {}

  area(): number {
    return Math.PI * this.radius * this.radius;
  }
}

const circle = new Circle(5);
console.log('圆的面积:', circle.area());
