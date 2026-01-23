import { Component, OnInit } from '@angular/core';
import { CartService, CartItem } from '../../../core/services/cart.service';
import { ProductsService } from '../../../core/services/products.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-cart-page',
  templateUrl: './cart-page.component.html',
  styleUrls: ['./cart-page.component.css'],
})
export class CartPageComponent implements OnInit {
  cartItems: CartItem[] = [];
  total = 0;
  showModal = false;
  itemToRemove: string | null = null;

  constructor(
    private cartService: CartService,
    private productsService: ProductsService,
    private toastr: ToastrService
  ) { }

  ngOnInit() {
    this.loadCart();
    // Subscribe to cart changes
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      this.total = this.cartService.getCartTotal();
    });
  }

  loadCart() {
    this.cartService.getCart().subscribe({
      next: (cart) => {
        this.cartItems = cart.items || [];
        this.total = cart.total || this.cartService.getCartTotal();
      },
      error: (err) => console.error('Failed to load cart:', err)
    });
  }

  increase(id: string) {
    this.cartService.increaseQty(id);
  }

  decrease(id: string) {
    this.cartService.decreaseQty(id);
  }

  remove(id: string) {
    this.itemToRemove = id;
    this.showModal = true;
  }

  confirmRemove() {
    if (this.itemToRemove !== null) {
      this.cartService.removeFromCart(this.itemToRemove);
      this.toastr.success('Item removed from cart!');
    }
    this.showModal = false;
    this.itemToRemove = null;
  }

  cancelRemove() {
    this.showModal = false;
    this.itemToRemove = null;
  }

  getImageUrl(thumbnail: string): string {
    return this.productsService.getImageUrl(thumbnail);
  }
}
