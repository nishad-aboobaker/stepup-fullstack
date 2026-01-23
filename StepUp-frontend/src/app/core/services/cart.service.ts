import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface CartItem {
  productId: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  rating: number;
  price: number;
  stock: number;
  thumbnail: string;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private apiUrl = 'http://localhost:5000/cart';
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  public cart$ = this.cartSubject.asObservable();

  constructor(private http: HttpClient) {
    // Load cart on init if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      this.loadCart();
    }
  }

  // Load cart from backend
  private loadCart(): void {
    this.getCart().subscribe({
      next: (cart) => {
        this.cartSubject.next(cart.items || []);
      },
      error: (err) => {
        console.error('Failed to load cart:', err);
        this.cartSubject.next([]);
      }
    });
  }

  // Get cart from backend
  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl).pipe(
      tap((cart) => {
        this.cartSubject.next(cart.items || []);
      })
    );
  }

  // Add product to cart
  addToCart(product: any): Observable<any> {
    const payload = {
      productId: product._id || product.id,
      quantity: 1
    };
    return this.http.post(this.apiUrl, payload).pipe(
      tap(() => this.loadCart())
    );
  }

  // Update cart item quantity
  updateCartItem(productId: string, quantity: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${productId}`, { quantity }).pipe(
      tap(() => this.loadCart())
    );
  }

  // Increase quantity
  increaseQty(productId: string): void {
    const cart = this.cartSubject.value;
    const item = cart.find((p) => p.productId === productId);
    if (item) {
      this.updateCartItem(productId, item.quantity + 1).subscribe();
    }
  }

  // Decrease quantity
  decreaseQty(productId: string): void {
    const cart = this.cartSubject.value;
    const item = cart.find((p) => p.productId === productId);
    if (item) {
      if (item.quantity > 1) {
        this.updateCartItem(productId, item.quantity - 1).subscribe();
      } else {
        this.removeFromCart(productId);
      }
    }
  }

  // Remove item from cart
  removeFromCart(productId: string): void {
    this.http.delete(`${this.apiUrl}/${productId}`).pipe(
      tap(() => this.loadCart())
    ).subscribe();
  }

  // Clear entire cart
  clearCart(): Observable<any> {
    return this.http.delete(this.apiUrl).pipe(
      tap(() => this.cartSubject.next([]))
    );
  }

  // Calculate total price
  getCartTotal(): number {
    const cart = this.cartSubject.value;
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  // Calculate total quantity
  getTotalQty(): number {
    const cart = this.cartSubject.value;
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  // Get current cart items (for backward compatibility)
  getCartItems(): CartItem[] {
    return this.cartSubject.value;
  }

  // Clear local cart state (for logout)
  clearLocalCart(): void {
    this.cartSubject.next([]);
  }
}
