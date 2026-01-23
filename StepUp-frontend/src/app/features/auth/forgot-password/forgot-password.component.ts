import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css'],
})
export class ForgotPasswordComponent {
  email: string = '';
  currentPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private authService: AuthService
  ) { }

  changePassword() {
    // Validate all fields are filled
    if (!this.email || !this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.toastr.error('Please fill in all fields!');
      return;
    }

    // Validate new passwords match
    if (this.newPassword !== this.confirmPassword) {
      this.toastr.error('New passwords do not match!');
      return;
    }

    // Validate new password is different from current
    if (this.currentPassword === this.newPassword) {
      this.toastr.warning('New password must be different from current password!');
      return;
    }

    // Call the service
    this.authService.changePassword(this.email, this.currentPassword, this.newPassword).subscribe({
      next: (res) => {
        this.toastr.success('Password changed successfully! Please login with your new password.');
        this.router.navigate(['/auth/signin']);
      },
      error: (err) => {
        console.error('Password change failed', err);
        this.toastr.error(err?.error?.message || 'Failed to change password');
      }
    });
  }
}
