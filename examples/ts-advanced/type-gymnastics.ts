// TypeScript 类型体操练习

// 1. 实现 Pick<T, K>
type MyPick<T, K extends keyof T> = {
  [P in K]: T[P];
};

interface User {
  name: string;
  age: number;
  email: string;
}

type UserName = MyPick<User, 'name'>;
const userName: UserName = { name: '张三' };
console.log('MyPick:', userName);

// 2. 实现 Readonly<T>
type MyReadonly<T> = {
  readonly [P in keyof T]: T[P];
};

const readonlyUser: MyReadonly<User> = {
  name: '李四',
  age: 25,
  email: 'lisi@example.com',
};

// readonlyUser.name = '王五'; // 错误
console.log('MyReadonly:', readonlyUser);

// 3. 实现 TupleToObject<T>
type TupleToObject<T extends readonly (string | number | symbol)[]> = {
  [P in T[number]]: P;
};

const tuple = ['name', 'age', 'email'] as const;
type TupleObj = TupleToObject<typeof tuple>;
const tupleObj: TupleObj = { name: 'name', age: 'age', email: 'email' };
console.log('TupleToObject:', tupleObj);

// 4. 实现 Length<T>
type Length<T extends readonly any[]> = T['length'];

type TupleLength = Length<[1, 2, 3, 4]>;
console.log('TupleLength:', TupleLength);

// 5. 实现 Exclude<T, U>
type MyExclude<T, U> = T extends U ? never : T;

type Excluded = MyExclude<'a' | 'b' | 'c', 'a'>; // 'b' | 'c'
console.log('MyExclude:', Excluded);

// 6. 实现 Extract<T, U>
type MyExtract<T, U> = T extends U ? T : never;

type Extracted = MyExtract<'a' | 'b' | 'c', 'a' | 'b'>; // 'a' | 'b'
console.log('MyExtract:', Extracted);

// 7. 实现 ReturnType<T>
type MyReturnType<T extends (...args: any[]) => any> = T extends (
  ...args: any[]
) => infer R
  ? R
  : never;

function getUser() {
  return { name: '张三', age: 25 };
}

type UserReturn = MyReturnType<typeof getUser>;
const userReturn: UserReturn = { name: '李四', age: 30 };
console.log('MyReturnType:', userReturn);

// 8. 实现 Parameters<T>
type MyParameters<T extends (...args: any[]) => any> = T extends (
  ...args: infer P
) => any
  ? P
  : never;

function greet(name: string, age: number): string {
  return `Hello, ${name}, age ${age}`;
}

type GreetParams = MyParameters<typeof greet>; // [string, number]
const params: GreetParams = ['王五', 35];
console.log('MyParameters:', params);

// 9. 实现 Omit<T, K>
type MyOmit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

type UserWithoutEmail = MyOmit<User, 'email'>;
const userWithoutEmail: UserWithoutEmail = { name: '赵六', age: 40 };
console.log('MyOmit:', userWithoutEmail);

// 10. 实现 Partial<T>
type MyPartial<T> = {
  [P in keyof T]?: T[P];
};

const partialUser: MyPartial<User> = { name: '孙七' };
console.log('MyPartial:', partialUser);

// 11. 实现 Required<T>
type MyRequired<T> = {
  [P in keyof T]-?: T[P];
};

// 12. 实现 DeepReadonly<T>
type MyDeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object
    ? T[P] extends Function
      ? T[P]
      : MyDeepReadonly<T[P]>
    : T[P];
};

const deepObj = {
  a: 1,
  b: {
    c: 2,
    d: {
      e: 3,
    },
  },
};

type DeepReadonlyObj = MyDeepReadonly<typeof deepObj>;

// 13. 实现 Flatten<T>
type MyFlatten<T> = T extends Array<infer U> ? U : T;

type Flattened = MyFlatten<number[]>; // number
type NotFlattened = MyFlatten<string>; // string
console.log('MyFlatten:', Flattened);

// 14. 实现 IsEqual<T, U>
type IsEqual<T, U> =
  (<G>() => G extends T ? 1 : 2) extends <G>() => G extends U ? 1 : 2
    ? true
    : false;

type Equal1 = IsEqual<{ name: string }, { name: string }>; // true
type Equal2 = IsEqual<{ name: string }, { name: number }>; // false
console.log('IsEqual1:', Equal1);
console.log('IsEqual2:', Equal2);

// 15. 实现 Get<T, K>
type Get<T, K> = K extends keyof T
  ? T[K]
  : K extends `${infer First}.${infer Rest}`
    ? First extends keyof T
      ? Get<T[First], Rest>
      : never
    : never;

interface Nested {
  user: {
    name: string;
    address: {
      city: string;
    };
  };
}

type UserNameType = Get<Nested, 'user.name'>; // string
type CityType = Get<Nested, 'user.address.city'>; // string
console.log('Get userName:', UserNameType);
console.log('Get city:', CityType);

// 16. 实现 Trim<T>
type TrimLeft<T extends string> = T extends ` ${infer U}` ? TrimLeft<U> : T;
type TrimRight<T extends string> = T extends `${infer U} ` ? TrimRight<U> : T;
type Trim<T extends string> = TrimLeft<TrimRight<T>>;

type Trimmed = Trim<'  Hello World  '>; // 'Hello World'
console.log('Trim:', Trimmed);

// 17. 实现 Capitalize<T>
type Capitalize<T extends string> = T extends `${infer First}${infer Rest}`
  ? `${Uppercase<First>}${Rest}`
  : T;

type Capitalized = Capitalize<'hello'>; // 'Hello'
console.log('Capitalize:', Capitalized);

// 18. 实现 Unshift<T, U>
type Unshift<T extends any[], U> = [U, ...T];

type Unshifted = Unshift<[1, 2, 3], 0>; // [0, 1, 2, 3]
console.log('Unshift:', Unshifted);

// 19. 实现 Push<T, U>
type Push<T extends any[], U> = [...T, U];

type Pushed = Push<[1, 2, 3], 4>; // [1, 2, 3, 4]
console.log('Push:', Pushed);

// 20. 实现 Reverse<T>
type Reverse<T extends any[], Acc extends any[] = []> = T extends [
  infer First,
  ...infer Rest,
]
  ? Reverse<Rest, [First, ...Acc]>
  : Acc;

type Reversed = Reverse<[1, 2, 3, 4]>; // [4, 3, 2, 1]
console.log('Reverse:', Reversed);

// 21. 实现 Includes<T, U>
type Includes<T extends any[], U> = T extends [infer First, ...infer Rest]
  ? IsEqual<First, U> extends true
    ? true
    : Includes<Rest, U>
  : false;

type Included1 = Includes<[1, 2, 3], 2>; // true
type Included2 = Includes<[1, 2, 3], 4>; // false
console.log('Includes1:', Included1);
console.log('Includes2:', Included2);

// 22. 实现 Concat<T, U>
type Concat<T extends any[], U extends any[]> = [...T, ...U];

type Concatenated = Concat<[1, 2], [3, 4]>; // [1, 2, 3, 4]
console.log('Concat:', Concatenated);

// 23. 实现 Unique<T>
type Unique<T extends any[], Acc extends any[] = []> = T extends [
  infer First,
  ...infer Rest,
]
  ? Includes<Acc, First> extends true
    ? Unique<Rest, Acc>
    : Unique<Rest, [...Acc, First]>
  : Acc;

type Uniqued = Unique<[1, 2, 2, 3, 3, 3]>; // [1, 2, 3]
console.log('Unique:', Uniqued);

// 24. 实现 Filter<T, U>
type Filter<T extends any[], U> = T extends [infer First, ...infer Rest]
  ? First extends U
    ? [First, ...Filter<Rest, U>]
    : Filter<Rest, U>
  : [];

type Filtered = Filter<[1, 'a', 2, 'b', 3], number>; // [1, 2, 3]
console.log('Filter:', Filtered);

// 25. 实现 StringToUnion<T>
type StringToUnion<T extends string> = T extends `${infer First}${infer Rest}`
  ? First | StringToUnion<Rest>
  : never;

type StringUnion = StringToUnion<'abc'>; // 'a' | 'b' | 'c'
console.log('StringToUnion:', StringUnion);

// 26. 实现 DeepMerge<T, U>
type DeepMerge<T, U> = {
  [P in keyof T | keyof U]: P extends keyof T
    ? P extends keyof U
      ? T[P] extends object
        ? U[P] extends object
          ? DeepMerge<T[P], U[P]>
          : U[P]
        : U[P]
      : T[P]
    : P extends keyof U
      ? U[P]
      : never;
};

interface Obj1 {
  a: number;
  b: { c: string };
}

interface Obj2 {
  b: { d: boolean };
  e: string;
}

type Merged = DeepMerge<Obj1, Obj2>;
const merged: Merged = { a: 1, b: { c: 'hello', d: true }, e: 'world' };
console.log('DeepMerge:', merged);

// 27. 实现 ParseInt<T>
type ParseInt<T extends string> = T extends `${infer N extends number}`
  ? N
  : never;

type ParsedInt = ParseInt<'123'>; // 123
console.log('ParseInt:', ParsedInt);

// 28. 实现 ToString<T>
type ToString<T extends number | string | boolean> = `${T}`;

type Stringified = ToString<123>; // '123'
console.log('ToString:', Stringified);

// 29. 实现 Add<T, U>
type Add<T extends number, U extends number> = [
  ...Array<T>,
  ...Array<U>,
]['length'];

type Sum = Add<2, 3>; // 5
console.log('Add:', Sum);

// 30. 实现 Subtract<T, U>
type Subtract<T extends number, U extends number> = T extends U
  ? 0
  : [...Array<U>, infer _Rest extends any[]]['length'] extends T
    ? 0
    : Add<1, Subtract<T, Add<U, 1>>>;

// 这是一个简化版本，完整实现需要更复杂的递归
console.log('类型体操练习完成!');
