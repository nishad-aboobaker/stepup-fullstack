import { Component, OnInit } from '@angular/core';
import { OrdersService, Order } from '../../../core/services/orders.service';
import { InvoiceService } from '../../../core/services/invoice.service';
import { ProductsService } from '../../../core/services/products.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-order-management',
  templateUrl: './order-management.component.html',
  styleUrls: ['./order-management.component.css'],
})
export class OrderManagementComponent implements OnInit {
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  selectedStatus: string = 'all';
  statusOptions: { value: string; label: string }[] = [
    { value: 'all', label: 'All Orders' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Shipped', label: 'Shipped' },
    { value: 'Delivered', label: 'Delivered' },
    { value: 'Cancelled', label: 'Cancelled' },
  ];

  constructor(
    private ordersService: OrdersService,
    private invoiceService: InvoiceService,
    private productsService: ProductsService,
    private toastr: ToastrService
  ) { }

  ngOnInit() {
    this.loadAllOrders();
  }

  loadAllOrders() {
    this.ordersService.getAllOrders().subscribe({
      next: (orders) => {
        this.orders = orders || [];
        this.applyFilter();
      },
      error: (err) => {
        console.error('Failed to load orders', err);
        this.toastr.error('Failed to load orders. Please try again.');
      }
    });
  }

  applyFilter() {
    if (this.selectedStatus === 'all') {
      this.filteredOrders = [...this.orders];
    } else {
      this.filteredOrders = this.orders.filter(
        (order) => order.status === this.selectedStatus
      );
    }
  }

  onStatusFilterChange(value: string) {
    this.selectedStatus = value;
    this.applyFilter();
  }

  updateOrderStatus(orderId: string | undefined, newStatus: any) {
    if (!orderId) {
      this.toastr.error('Invalid Order ID');
      return;
    }

    // Convert newStatus to string if it's not already, although type should be strict
    const statusStr = String(newStatus);

    this.ordersService.updateOrderStatus(orderId, statusStr).then(result => {
      if (result && result.updated) {
        this.toastr.success('Order status updated successfully!');
        this.loadAllOrders(); // Refresh the list
      } else {
        this.toastr.info('Status update simulation: Backend update not implemented.');
      }
    }).catch(error => {
      console.error('Error updating order status:', error);
      this.toastr.error('An error occurred while updating the order status');
    });
  }

  async downloadInvoice(order: Order) {
    try {
      await this.invoiceService.generateShippingLabel(order);
      this.toastr.success('Shipping label downloaded successfully!');
    } catch (error) {
      this.toastr.error('Failed to generate shipping label. Please try again.');
    }
  }

  getImageUrl(thumbnail: string): string {
    return this.productsService.getImageUrl(thumbnail);
  }

  cancelOrder(orderId: string | undefined) {
    if (!orderId) {
      this.toastr.error('Invalid Order ID');
      return;
    }

    if (confirm('Are you sure you want to cancel this order?')) {
      this.ordersService.cancelOrder(orderId).subscribe({
        next: () => {
          this.toastr.success('Order cancelled successfully!');
          this.loadAllOrders(); // Refresh the list
        },
        error: (err) => {
          console.error('Error cancelling order:', err);
          this.toastr.error(err?.error?.message || 'Failed to cancel order');
        }
      });
    }
  }
}
