import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { Cart } from './schemas/cart.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AddItemDto {
    productId: string;
    quantity: number;
    price: number;
}

interface UpdateQuantityDto {
    quantity: number;
}

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
    constructor(private readonly cartService: CartService) { }

    @Get()
    getCart(@Request() req: { user: { userId: string } }): Promise<Cart> {
        return this.cartService.getCart(req.user.userId);
    }

    @Post('items')
    addItem(
        @Request() req: { user: { userId: string } },
        @Body() body: AddItemDto,
    ): Promise<Cart> {
        return this.cartService.addItem(
            req.user.userId,
            body.productId,
            body.quantity,
            body.price,
        );
    }

    @Put('items/:productId')
    updateQuantity(
        @Request() req: { user: { userId: string } },
        @Param('productId') productId: string,
        @Body() body: UpdateQuantityDto,
    ): Promise<Cart> {
        return this.cartService.updateItemQuantity(
            req.user.userId,
            productId,
            body.quantity,
        );
    }

    @Delete('items/:productId')
    removeItem(
        @Request() req: { user: { userId: string } },
        @Param('productId') productId: string,
    ): Promise<Cart> {
        return this.cartService.removeItem(req.user.userId, productId);
    }

    @Delete()
    clearCart(@Request() req: { user: { userId: string } }): Promise<Cart> {
        return this.cartService.clearCart(req.user.userId);
    }
}
