import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UserService, User } from '../../../core/services/user.service';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css'],
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  loading = true;

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        // Filter out admin users - they shouldn't be managed through this interface
        this.users = users.filter(user => user.role !== 'admin');
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load users', err);
        this.toastr.error('Failed to load users. Please try again.');
        this.loading = false;
      }
    });
  }

  toggleBlock(user: User): void {
    const action = user.isBlocked ? 'unblock' : 'block';
    const serviceMethod = user.isBlocked
      ? this.userService.unblockUser(user._id)
      : this.userService.blockUser(user._id);

    serviceMethod.subscribe({
      next: (response) => {
        this.toastr.success(`User ${action}ed successfully!`);
        // Update user in the list
        user.isBlocked = !user.isBlocked;
      },
      error: (err) => {
        console.error(`Failed to ${action} user`, err);
        this.toastr.error(`Failed to ${action} user. Please try again.`);
      }
    });
  }

  viewUser(user: User): void {
    this.router.navigate(['/users/user-detail', user.email]);
  }
}
