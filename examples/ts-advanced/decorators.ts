// TypeScript 装饰器示例

// 启用装饰器需要在 tsconfig.json 中配置:
// "experimentalDecorators": true,
// "emitDecoratorMetadata": true

// 1. 类装饰器
function sealed(constructor: Function): void {
  Object.seal(constructor);
  Object.seal(constructor.prototype);
  console.log('类装饰器: sealed');
}

@sealed
class Greeter {
  greeting: string;

  constructor(message: string) {
    this.greeting = message;
  }

  greet(): string {
    return `Hello, ${this.greeting}`;
  }
}

const greeter = new Greeter('World');
console.log('类装饰器示例:', greeter.greet());

// 2. 类装饰器工厂
function configurable(value: boolean) {
  return function (constructor: Function) {
    constructor.prototype.configurable = value;
    console.log(`类装饰器工厂: configurable = ${value}`);
  };
}

@configurable(true)
class ConfigurableClass {
  configurable: boolean;
}

const configClass = new ConfigurableClass();
console.log('configurable:', configClass.configurable);

// 3. 属性装饰器
function readonly(target: any, propertyKey: string): void {
  Object.defineProperty(target, propertyKey, {
    writable: false,
  });
  console.log(`属性装饰器: readonly ${propertyKey}`);
}

class Person {
  @readonly
  name: string;

  constructor(name: string) {
    this.name = name;
  }
}

const person = new Person('张三');
// person.name = '李四'; // 错误：无法分配到 "name"，因为它是只读属性
console.log('属性装饰器示例:', person.name);

// 4. 属性装饰器工厂
function logProperty(target: any, propertyKey: string): void {
  let value = target[propertyKey];

  const getter = () => {
    console.log(`获取 ${propertyKey}: ${value}`);
    return value;
  };

  const setter = (newValue: any) => {
    console.log(`设置 ${propertyKey}: ${newValue}`);
    value = newValue;
  };

  Object.defineProperty(target, propertyKey, {
    get: getter,
    set: setter,
    enumerable: true,
    configurable: true,
  });
}

class User {
  @logProperty
  age: number;

  constructor(age: number) {
    this.age = age;
  }
}

const user = new User(25);
user.age = 30;
console.log('用户年龄:', user.age);

// 5. 方法装饰器
function enumerable(value: boolean) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    descriptor.enumerable = value;
    console.log(`方法装饰器: ${propertyKey} enumerable = ${value}`);
  };
}

class Calculator {
  @enumerable(false)
  add(a: number, b: number): number {
    return a + b;
  }

  @enumerable(true)
  multiply(a: number, b: number): number {
    return a * b;
  }
}

const calculator = new Calculator();
console.log('Calculator 可枚举属性:', Object.keys(calculator));

// 6. 方法装饰器示例
function timeLog(
  target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor,
) {
  const originalMethod = descriptor.value;

  descriptor.value = function (...args: any[]) {
    console.log(`调用 ${propertyKey} 方法，参数: ${args}`);
    const start = Date.now();
    const result = originalMethod.apply(this, args);
    const end = Date.now();
    console.log(`${propertyKey} 方法执行时间: ${end - start}ms`);
    return result;
  };

  return descriptor;
}

class DataProcessor {
  @timeLog
  process(data: string[]): string[] {
    return data.map((item) => item.toUpperCase());
  }
}

const processor = new DataProcessor();
const result = processor.process(['a', 'b', 'c']);
console.log('处理结果:', result);

// 7. 参数装饰器
function required(
  target: any,
  propertyKey: string,
  parameterIndex: number,
): void {
  console.log(
    `参数装饰器: ${propertyKey} 的第 ${parameterIndex} 个参数是必需的`,
  );
}

class Validator {
  validate(@required name: string, @required age: number): boolean {
    return name.length > 0 && age > 0;
  }
}

const validator = new Validator();
console.log('验证结果:', validator.validate('张三', 25));

// 8. 装饰器组合
function first() {
  console.log('first(): factory evaluated');
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    console.log('first(): called');
  };
}

function second() {
  console.log('second(): factory evaluated');
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    console.log('second(): called');
  };
}

class DecoratorCombination {
  @first()
  @second()
  method(): void {
    console.log('方法执行');
  }
}

const combo = new DecoratorCombination();
combo.method();

// 9. 元数据装饰器 (需要 reflect-metadata 库)
import 'reflect-metadata';

const TYPE_KEY = Symbol('type');

function type(type: Function) {
  return function (target: any, propertyKey: string) {
    Reflect.defineMetadata(TYPE_KEY, type, target, propertyKey);
  };
}

function getType(target: any, propertyKey: string): Function {
  return Reflect.getMetadata(TYPE_KEY, target, propertyKey);
}

class MetaClass {
  @type(String)
  name: string;

  @type(Number)
  age: number;
}

const metaClass = new MetaClass();
console.log('name 类型:', getType(metaClass, 'name'));
console.log('age 类型:', getType(metaClass, 'age'));
