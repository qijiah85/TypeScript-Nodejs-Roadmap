// TypeScript 函数示例

// 1. 函数声明
function add(a: number, b: number): number {
  return a + b;
}

console.log('加法:', add(2, 3));

// 2. 函数表达式
const multiply = function (a: number, b: number): number {
  return a * b;
};

console.log('乘法:', multiply(2, 3));

// 3. 箭头函数
const divide = (a: number, b: number): number => {
  if (b === 0) {
    throw new Error('除数不能为0');
  }
  return a / b;
};

console.log('除法:', divide(10, 2));

// 4. 默认参数
function greet(name: string, greeting: string = '你好'): void {
  console.log(`${greeting}, ${name}!`);
}

greet('张三');
greet('李四', '欢迎');

// 5. 可选参数
function introduce(name: string, age?: number): void {
  if (age) {
    console.log(`我是 ${name}，今年 ${age} 岁。`);
  } else {
    console.log(`我是 ${name}。`);
  }
}

introduce('王五');
introduce('赵六', 30);

// 6. 剩余参数
function sum(...numbers: number[]): number {
  return numbers.reduce((acc, num) => acc + num, 0);
}

console.log('求和:', sum(1, 2, 3, 4, 5));

// 7. 函数重载
function format(value: string): string;
function format(value: number): string;
function format(value: boolean): string;
function format(value: string | number | boolean): string {
  if (typeof value === 'string') {
    return `字符串: ${value}`;
  } else if (typeof value === 'number') {
    return `数字: ${value}`;
  } else {
    return `布尔值: ${value}`;
  }
}

console.log(format('Hello'));
console.log(format(42));
console.log(format(true));

// 8. 回调函数
function processData(
  data: string[],
  callback: (item: string) => string,
): string[] {
  return data.map(callback);
}

const names = ['张三', '李四', '王五'];
const upperNames = processData(names, (name) => name.toUpperCase());
console.log('大写名字:', upperNames);

// 9. 函数类型
type Operation = (a: number, b: number) => number;

const subtract: Operation = (a, b) => a - b;
console.log('减法:', subtract(5, 3));

// 10. 立即执行函数
const result = (function (a: number, b: number): number {
  return a * b;
})(3, 4);

console.log('立即执行函数结果:', result);
