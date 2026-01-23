import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../../../core/services/cart.service';
import { OrdersService, Order } from '../../../core/services/orders.service';
import { AuthService } from '../../../core/services/auth.service';
import { ProductsService } from '../../../core/services/products.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-checkout-page',
  templateUrl: './checkout-page.component.html',
  styleUrls: ['./checkout-page.component.css'],
})
export class CheckoutPageComponent implements OnInit {
  cartItems: CartItem[] = [];
  total = 0;
  shippingForm = {
    name: '',
    email: '',
    address: '',
    city: '',
    zip: '',
  };
  paymentMethod: 'COD' | 'ONLINE' = 'COD'; // Default to COD
  showPaymentModal = false;
  isProcessing = false;

  constructor(
    private cartService: CartService,
    private ordersService: OrdersService,
    private authService: AuthService,
    private productsService: ProductsService,
    private router: Router,
    private toastr: ToastrService
  ) { }

  ngOnInit() {
    // Check if user is authenticated
    if (!this.authService.isAuthenticated()) {
      this.toastr.error('Please login to access checkout');
      this.router.navigate(['/auth/signin']);
      return;
    }

    this.loadCart();

    // Pre-fill shipping form with user data if available
    const user = this.authService.getCurrentUser();
    if (user) {
      this.shippingForm.name = user.name || '';
      this.shippingForm.email = user.email || '';
    }
  }

  loadCart() {
    this.cartService.getCart().subscribe({
      next: (cart) => {
        this.cartItems = cart.items || [];
        // Optional logic if total is calculated differently in observable
      },
      error: (err) => console.error('Failed to load cart', err)
    });
    this.total = this.cartService.getCartTotal();

    // Check empty cart after loading (ideally inside subscribe, but for now strict check might be delayed)
    // We can rely on template to show empty state or handle inside subscribe.
  }

  onSubmit() {
    if (!this.isShippingFormValid()) {
      this.toastr.error('Please fill in all required fields');
      return;
    }

    if (!this.authService.isAuthenticated()) {
      this.toastr.error('Please login to place an order');
      this.router.navigate(['/auth/signin']);
      return;
    }

    // Show modal and start processing
    this.isProcessing = true;
    this.showPaymentModal = true;

    // Place order with selected payment method
    this.ordersService.placeOrder(this.cartItems, this.shippingForm, this.paymentMethod).subscribe({
      next: (order) => {
        this.cartService.clearCart(); // Clear the cart
        this.isProcessing = false; // Switch to success state
        this.toastr.success('Order placed successfully!');
      },
      error: (error) => {
        this.isProcessing = false;
        this.showPaymentModal = false;
        this.toastr.error('Failed to place order. Please try again.');
        console.error('Order placement failed:', error);
      }
    });
  }

  onModalClose() {
    this.showPaymentModal = false;
    this.router.navigate(['/products']);
  }

  isShippingFormValid(): boolean {
    return !!(
      this.shippingForm.name &&
      this.shippingForm.email &&
      this.shippingForm.address &&
      this.shippingForm.city &&
      this.shippingForm.zip
    );
  }

  getImageUrl(thumbnail: string): string {
    return this.productsService.getImageUrl(thumbnail);
  }
}
