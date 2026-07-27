// TypeScript 高级类型示例

// 1. 联合类型
type StringOrNumber = string | number;

function printValue(value: StringOrNumber): void {
  console.log('值:', value);
}

printValue('Hello');
printValue(42);

// 2. 交叉类型
interface Name {
  name: string;
}

interface Age {
  age: number;
}

type Person = Name & Age;

const person: Person = {
  name: '张三',
  age: 25
};

console.log('交叉类型:', person);

// 3. 条件类型
type IsArray<T> = T extends any[] ? true : false;

type A = IsArray<number[]>; // true
type B = IsArray<string>; // false

console.log('是否数组A:', A);
console.log('是否数组B:', B);

// 4. 条件类型推断
type ReturnType<T> = T extends (...args: any[]) => infer R ? R : never;

function getUser() {
  return { name: '李四', age: 30 };
}

type UserReturn = ReturnType<typeof getUser>;
const user: UserReturn = { name: '王五', age: 35 };

console.log('返回类型:', user);

// 5. 映射类型
type Readonly<T> = {
  readonly [P in keyof T]: T[P];
};

interface User {
  name: string;
  age: number;
}

type ReadonlyUser = Readonly<User>;
const readonlyUser: ReadonlyUser = { name: '赵六', age: 40 };
// readonlyUser.name = '钱七'; // 错误

console.log('只读用户:', readonlyUser);

// 6. 映射类型修饰符
type Partial<T> = {
  [P in keyof T]?: T[P];
};

type Required<T> = {
  [P in keyof T]-?: T[P];
};

const partialUser: Partial<User> = { name: '孙八' };
console.log('部分用户:', partialUser);

// 7. keyof 操作符
type UserKeys = keyof User; // "name" | "age"

function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

console.log('获取属性:', getProperty(user, 'name'));

// 8. typeof 操作符
const colors = ['red', 'green', 'blue'];
type ColorArray = typeof colors; // string[]
type Color = typeof colors[number]; // string

const color: Color = 'yellow';
console.log('颜色:', color);

// 9. 模板字面量类型
type EventName<T extends string> = `${T}Changed`;

type ClickEvent = EventName<'click'>; // "clickChanged"
type FocusEvent = EventName<'focus'>; // "focusChanged"

const clickEvent: ClickEvent = 'clickChanged';
console.log('事件名称:', clickEvent);

// 10. 递归类型
type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

const json: JsonValue = {
  name: '张三',
  age: 25,
  address: {
    city: '北京',
    street: '中关村'
  },
  tags: ['程序员', 'TypeScript']
};

console.log('JSON值:', json);

// 11. 类型体操练习
type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object
    ? DeepReadonly<T[P]>
    : T[P];
};

const deepObj = {
  a: 1,
  b: {
    c: 2,
    d: {
      e: 3
    }
  }
};

type DeepReadonlyObj = DeepReadonly<typeof deepObj>;

// 12. infer 使用示例
type Flatten<T> = T extends Array<infer U> ? U : T;

type Flattened = Flatten<number[]>; // number
type NotFlattened = Flatten<string>; // string

console.log('扁平化类型:', Flattened);

// 13. 类型守卫
interface Bird {
  fly(): void;
  layEggs(): void;
}

interface Fish {
  swim(): void;
  layEggs(): void;
}

function isBird(animal: Bird | Fish): animal is Bird {
  return (animal as Bird).fly !== undefined;
}

function move(animal: Bird | Fish): void {
  if (isBird(animal)) {
    animal.fly();
  } else {
    animal.swim();
  }
}

// 14. 联合类型的分布式条件类型
type ToArray<T> = T extends any ? T[] : never;

type StringOrNumberArray = ToArray<string | number>; // string[] | number[]
console.log('分布式条件类型:', StringOrNumberArray);

// 15. 类型断言
interface Shape {
  kind: 'circle' | 'square';
}

interface Circle extends Shape {
  kind: 'circle';
  radius: number;
}

interface Square extends Shape {
  kind: 'square';
  sideLength: number;
}

function getArea(shape: Circle | Square): number {
  if (shape.kind === 'circle') {
    return Math.PI * shape.radius * shape.radius;
  }
  return shape.sideLength * shape.sideLength;
}

console.log('圆面积:', getArea({ kind: 'circle', radius: 5 }));
console.log('正方形面积:', getArea({ kind: 'square', sideLength: 4 }));