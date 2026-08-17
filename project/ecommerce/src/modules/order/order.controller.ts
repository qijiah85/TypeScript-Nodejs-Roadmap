import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';
import { User } from '@prisma/client';

@Controller('api/orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createOrder(@GetUser() user: User, @Body() dto: CreateOrderDto) {
    return this.orderService.createOrder(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getOrders(
    @GetUser() user: User,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.orderService.getOrders(
      user.id,
      parseInt(page),
      parseInt(limit),
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOrderById(@GetUser() user: User, @Param('id') id: string) {
    return this.orderService.getOrderById(user.id, id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id/cancel')
  async cancelOrder(@GetUser() user: User, @Param('id') id: string) {
    return this.orderService.cancelOrder(user.id, id);
  }
}
