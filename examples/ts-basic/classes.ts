// TypeScript 类示例

// 1. 基础类
class Person {
  name: string;
  age: number;

  constructor(name: string, age: number) {
    this.name = name;
    this.age = age;
  }

  greet(): void {
    console.log(`你好, 我是 ${this.name}，今年 ${this.age} 岁。`);
  }
}

const person = new Person('张三', 25);
person.greet();

// 2. 访问修饰符
class Student {
  private id: number;
  public name: string;
  protected grade: string;

  constructor(id: number, name: string, grade: string) {
    this.id = id;
    this.name = name;
    this.grade = grade;
  }

  getInfo(): string {
    return `ID: ${this.id}, 姓名: ${this.name}, 年级: ${this.grade}`;
  }
}

const student = new Student(1, '李四', '三年级');
console.log('学生信息:', student.getInfo());
console.log('学生姓名:', student.name);
// console.log(student.id); // 错误：属性 "id" 是私有的

// 3. 继承
class Teacher extends Person {
  subject: string;

  constructor(name: string, age: number, subject: string) {
    super(name, age);
    this.subject = subject;
  }

  teach(): void {
    console.log(`${this.name} 老师教 ${this.subject}。`);
  }
}

const teacher = new Teacher('王五', 35, '数学');
teacher.greet();
teacher.teach();

// 4. 静态属性和方法
class MathUtils {
  static PI: number = 3.14159;

  static calculateArea(radius: number): number {
    return this.PI * radius * radius;
  }
}

console.log('PI:', MathUtils.PI);
console.log('圆面积:', MathUtils.calculateArea(5));

// 5. 抽象类
abstract class Animal {
  protected name: string;

  constructor(name: string) {
    this.name = name;
  }

  abstract makeSound(): void;

  move(): void {
    console.log(`${this.name} 在移动。`);
  }
}

class Dog extends Animal {
  makeSound(): void {
    console.log(`${this.name} 汪汪叫！`);
  }
}

const dog = new Dog('旺财');
dog.makeSound();
dog.move();

// 6. getter 和 setter
class User {
  private _password: string;

  constructor(password: string) {
    this._password = password;
  }

  get password(): string {
    return '******';
  }

  set password(newPassword: string) {
    if (newPassword.length >= 6) {
      this._password = newPassword;
    } else {
      console.log('密码长度不能小于6位');
    }
  }
}

const user = new User('123456');
console.log('密码:', user.password);
user.password = '123'; // 密码长度不能小于6位
user.password = 'abcdef';
console.log('密码:', user.password);
