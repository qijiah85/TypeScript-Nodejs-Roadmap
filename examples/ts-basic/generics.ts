// TypeScript 泛型示例

// 1. 泛型函数
function identity<T>(arg: T): T {
  return arg;
}

const num = identity<number>(42);
const str = identity<string>('Hello');
const bool = identity(true); // 类型推断

console.log('数字:', num);
console.log('字符串:', str);
console.log('布尔值:', bool);

// 2. 泛型数组
function getFirstElement<T>(arr: T[]): T {
  return arr[0];
}

const numbers = [1, 2, 3, 4, 5];
const fruits = ['苹果', '香蕉', '橙子'];

console.log('第一个数字:', getFirstElement(numbers));
console.log('第一个水果:', getFirstElement(fruits));

// 3. 泛型接口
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

console.log('容器值:', numberContainer.getValue());

// 4. 泛型类
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  size(): number {
    return this.items.length;
  }
}

const numberStack = new Stack<number>();
numberStack.push(1);
numberStack.push(2);
numberStack.push(3);
console.log('栈大小:', numberStack.size());
console.log('弹出:', numberStack.pop());

const stringStack = new Stack<string>();
stringStack.push('A');
stringStack.push('B');
console.log('栈大小:', stringStack.size());
console.log('弹出:', stringStack.pop());

// 5. 泛型约束
interface Lengthwise {
  length: number;
}

function logLength<T extends Lengthwise>(arg: T): T {
  console.log('长度:', arg.length);
  return arg;
}

logLength('Hello');
logLength([1, 2, 3]);
logLength({ length: 10, value: 'test' });

// 6. 泛型约束与 keyof
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = {
  name: '张三',
  age: 25,
  city: '北京',
};

console.log('姓名:', getProperty(user, 'name'));
console.log('年龄:', getProperty(user, 'age'));

// 7. 泛型默认值
interface Config<T = string> {
  value: T;
}

const config1: Config = { value: 'hello' };
const config2: Config<number> = { value: 42 };

console.log('配置1:', config1);
console.log('配置2:', config2);

// 8. 泛型工具类型
type User = {
  name: string;
  age: number;
};

type ReadonlyUser = Readonly<User>;
type PartialUser = Partial<User>;
type PickUser = Pick<User, 'name'>;

const readonlyUser: ReadonlyUser = { name: '李四', age: 30 };
// readonlyUser.name = '王五'; // 错误

console.log('只读用户:', readonlyUser);

// 9. 泛型条件类型
type IsString<T> = T extends string ? true : false;

type A = IsString<string>; // true
type B = IsString<number>; // false

console.log('类型A:', typeof true);
console.log('类型B:', typeof false);

// 10. 泛型推断
function createPair<T, U>(first: T, second: U): [T, U] {
  return [first, second];
}

const pair1 = createPair('hello', 42);
const pair2 = createPair(true, 'world');

console.log('配对1:', pair1);
console.log('配对2:', pair2);
