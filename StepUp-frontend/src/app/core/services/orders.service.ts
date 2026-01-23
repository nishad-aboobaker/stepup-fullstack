import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CartItem } from './cart.service';

export interface Order {
  _id?: string;
  id?: string;
  userId: string;
  items: CartItem[];
  total: number;
  shippingAddress: {
    name: string;
    email: string;
    address: string;
    city: string;
    zip: string;
  };
  orderDate: Date;
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
}

@Injectable({
  providedIn: 'root',
})
export class OrdersService {
  private apiUrl = 'http://localhost:5000/orders';

  constructor(private http: HttpClient) { }

  // Place a new order
  placeOrder(
    items: CartItem[],
    shippingAddress: Order['shippingAddress'],
    paymentMethod: 'COD' | 'ONLINE' = 'COD'
  ): Observable<Order> {
    const payload = {
      items,
      shippingAddress,
      paymentMethod
    };
    return this.http.post<Order>(this.apiUrl, payload);
  }

  // Get user's orders
  getOrders(): Observable<Order[]> {
    return this.http.get<any[]>(`${this.apiUrl}/my`).pipe(
      map(orders => orders.map(order => this.mapOrderResponse(order)))
    );
  }

  // Get single order by ID
  getOrderById(id: string): Observable<Order> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(order => this.mapOrderResponse(order))
    );
  }

  // Admin: Get all orders from all users
  getAllOrders(): Observable<Order[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/all`).pipe(
      map(orders => orders.map(order => this.mapOrderResponse(order)))
    );
  }

  // Admin: Get orders for a specific user
  getUserOrders(userId: string): Observable<Order[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/user/${userId}`).pipe(
      map(orders => orders.map(order => this.mapOrderResponse(order)))
    );
  }

  // Admin: Update order status (Placeholder - backend support needed)
  updateOrderStatus(id: string, status: string): Promise<any> {
    return this.http.put(`${this.apiUrl}/admin/${id}/status`, { status }).toPromise();
  }

  // Map backend response to frontend Order interface
  private mapOrderResponse(backendOrder: any): Order {
    return {
      _id: backendOrder._id,
      id: backendOrder._id, // Map _id to id for template compatibility
      userId: backendOrder.user?._id || backendOrder.user,
      items: backendOrder.items || [],
      total: backendOrder.subtotal, // Map subtotal to total
      shippingAddress: backendOrder.shippingAddress || {
        name: '',
        email: '',
        address: '',
        city: '',
        zip: ''
      },
      orderDate: backendOrder.createdAt ? new Date(backendOrder.createdAt) : new Date(),
      status: backendOrder.status
    };
  }

  // Cancel order (admin only)
  cancelOrder(orderId: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/admin/${orderId}/cancel`, {});
  }
}
