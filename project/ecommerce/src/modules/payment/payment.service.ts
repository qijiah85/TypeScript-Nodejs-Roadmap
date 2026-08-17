import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  async createPayment(
    orderId: string,
    userId: string,
    dto: CreatePaymentDto,
  ): Promise<{ success: boolean; orderId: string; transactionId?: string }> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new BadRequestException('Order not found');
    }

    if (order.userId !== userId) {
      throw new BadRequestException('Unauthorized');
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Order is not pending');
    }

    // 模拟支付处理
    const paymentResult = await this.processPayment(
      dto,
      order.totalAmount.toNumber(),
    );

    if (!paymentResult.success) {
      await this.prisma.order.update({
        where: { id: orderId },
        data: { paymentStatus: PaymentStatus.FAILED },
      });

      throw new BadRequestException('Payment failed');
    }

    // 更新订单状态
    await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.PAID,
        paymentStatus: PaymentStatus.PAID,
      },
    });

    return {
      success: true,
      orderId,
      transactionId: paymentResult.transactionId,
    };
  }

  private async processPayment(
    _dto: CreatePaymentDto,
    _amount: number,
  ): Promise<{ success: boolean; transactionId?: string }> {
    // 模拟第三方支付接口调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    return {
      success: true,
      transactionId: `TXN-${Date.now()}`,
    };
  }
}
