// TypeScript 基础类型示例

// 1. 基础类型
let name: string = '张三';
let age: number = 25;
let isStudent: boolean = true;
let score: number = 95.5;

console.log(
  `姓名: ${name}, 年龄: ${age}, 是否学生: ${isStudent}, 分数: ${score}`,
);

// 2. 数组类型
let numbers: number[] = [1, 2, 3, 4, 5];
let fruits: Array<string> = ['苹果', '香蕉', '橙子'];

console.log('数字数组:', numbers);
console.log('水果数组:', fruits);

// 3. 元组类型
let user: [string, number] = ['张三', 25];
console.log('元组:', user);

// 4. 枚举类型
enum Color {
  Red,
  Green,
  Blue,
}

let color: Color = Color.Green;
console.log('颜色:', Color[color]);

// 5. any 类型
let data: any = 'hello';
data = 123;
console.log('any类型:', data);

// 6. void 类型
function sayHello(): void {
  console.log('Hello TypeScript!');
}
sayHello();

// 7. never 类型
function error(message: string): never {
  throw new Error(message);
}

// 8. null 和 undefined
let n: null = null;
let u: undefined = undefined;
console.log('null:', n, 'undefined:', u);

// 9. 类型推断
let city = '北京'; // 自动推断为 string 类型
console.log('城市:', city);

// 10. 类型断言
let someValue: any = '这是一个字符串';
let strLength: number = (someValue as string).length;
console.log('字符串长度:', strLength);
