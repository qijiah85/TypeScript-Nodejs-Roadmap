import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  const mockUserService = {
    createUser: jest.fn(),
    findByEmail: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: mockUserService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const dto = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      };

      mockUserService.createUser.mockResolvedValue({
        id: '1',
        email: dto.email,
        name: dto.name,
      });
      mockJwtService.sign.mockReturnValue('jwt-token');

      const result = await service.register(dto);

      expect(result).toHaveProperty('token', 'jwt-token');
      expect(result).toHaveProperty('user');
      expect(mockUserService.createUser).toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should login with valid credentials', async () => {
      const dto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const hashedPassword = await bcrypt.hash(dto.password, 10);
      mockUserService.findByEmail.mockResolvedValue({
        id: '1',
        email: dto.email,
        password: hashedPassword,
      });
      mockJwtService.sign.mockReturnValue('jwt-token');

      const result = await service.login(dto);

      expect(result).toHaveProperty('token', 'jwt-token');
      expect(mockUserService.findByEmail).toHaveBeenCalledWith(dto.email);
    });

    it('should throw UnauthorizedException with invalid credentials', async () => {
      const dto = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const hashedPassword = await bcrypt.hash('correctpassword', 10);
      mockUserService.findByEmail.mockResolvedValue({
        id: '1',
        email: dto.email,
        password: hashedPassword,
      });

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });
});
