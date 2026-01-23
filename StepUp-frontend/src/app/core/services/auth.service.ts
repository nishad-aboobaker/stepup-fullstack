import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CartService } from './cart.service';

interface User {
  _id?: string;
  name: string;
  email: string;
  role: string;
  blocked?: boolean;
}

interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:5000';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private http: HttpClient,
    private cartService: CartService
  ) {
    // Load user from localStorage on init
    const user = this.getCurrentUser();
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  signup(userData: any): void {
    this.http
      .post<AuthResponse>(`${this.apiUrl}/auth/register`, userData)
      .subscribe({
        next: (res) => {
          console.log('Signup Successful', res);
          this.toastr.success('Account created successfully!');
          this.router.navigate(['/auth/signin']);
        },
        error: (err) => {
          console.error('Signup failed', err);
          this.toastr.error(err?.error?.message || 'Registration failed');
        }
      });
  }

  login(credentials: any): void {
    this.http
      .post<AuthResponse>(`${this.apiUrl}/auth/login`, credentials)
      .subscribe({
        next: (res) => {
          if (res.success && res.token && res.user) {

            localStorage.setItem('token', res.token);
            localStorage.setItem('loggedInUser', JSON.stringify(res.user));
            this.currentUserSubject.next(res.user);

            this.toastr.success('Login successful!');


            if (res.user.role === 'admin') {
              this.router.navigate(['/dashboard']);
            } else {
              this.router.navigate(['']);
            }
          }
        },
        error: (err) => {
          console.error('Login failed', err);
          this.toastr.error(err?.error?.message || 'Invalid credentials');
        }
      });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('loggedInUser');
    this.currentUserSubject.next(null);
    this.cartService.clearLocalCart(); 
    this.toastr.success('Logged out successfully!');
    this.router.navigate(['']);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('loggedInUser');
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Get user profile from backend
  getUserProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/profile`).pipe(
      tap((user: any) => {
        localStorage.setItem('loggedInUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }

  // Change password
  changePassword(email: string, currentPassword: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/change-password`, {
      email,
      currentPassword,
      newPassword
    });
  }
}
