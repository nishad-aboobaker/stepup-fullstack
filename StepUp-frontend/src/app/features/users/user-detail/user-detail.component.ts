import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { OrdersService, Order } from 'src/app/core/services/orders.service';
import { UserService, User } from 'src/app/core/services/user.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-detail',
  templateUrl: './user-detail.component.html',
  styleUrls: ['./user-detail.component.css'],
})
export class UserDetailComponent implements OnInit {
  user: User | null = null;
  orders: Order[] = [];
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private userService: UserService,
    private ordersService: OrdersService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    const email = this.route.snapshot.paramMap.get('email');
    if (email) {
      this.loadUserDetails(email);
    }
  }

  loadUserDetails(email: string): void {
    this.loading = true;
    this.userService.getUserByEmail(email).subscribe({
      next: (user) => {
        this.user = user;
        this.loadUserOrders(user._id);
      },
      error: (err) => {
        console.error('Failed to load user details', err);
        this.toastr.error('Failed to load user details. Please try again.');
        this.loading = false;
      }
    });
  }

  loadUserOrders(userId: string): void {
    this.ordersService.getUserOrders(userId).subscribe({
      next: (orders) => {
        this.orders = orders;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load user orders', err);
        this.loading = false;
      }
    });
  }
}
