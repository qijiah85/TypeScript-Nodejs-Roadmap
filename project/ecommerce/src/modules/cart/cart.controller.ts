import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetUser } from '../auth/get-user.decorator';
import { User } from '@prisma/client';

@Controller('api/cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async addToCart(@GetUser() user: User, @Body() dto: AddToCartDto) {
    return this.cartService.addToCart(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getCart(@GetUser() user: User) {
    return this.cartService.getCart(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async updateCartItem(
    @GetUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateCartDto,
  ) {
    return this.cartService.updateCartItem(user.id, id, dto.quantity);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async removeFromCart(@GetUser() user: User, @Param('id') id: string) {
    return this.cartService.removeFromCart(user.id, id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete()
  async clearCart(@GetUser() user: User) {
    return this.cartService.clearCart(user.id);
  }
}
