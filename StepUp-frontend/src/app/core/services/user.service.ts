import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
    isBlocked: boolean;
    createdAt: Date;
}

@Injectable({
    providedIn: 'root',
})
export class UserService {
    private apiUrl = 'http://localhost:5000/users';

    constructor(private http: HttpClient) { }

    // Admin: Get all users
    getAllUsers(): Observable<User[]> {
        return this.http.get<User[]>(`${this.apiUrl}/admin/all`);
    }

    // Admin: Get user by email
    getUserByEmail(email: string): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/admin/email/${email}`);
    }

    // Admin: Block user
    blockUser(userId: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/admin/${userId}/block`, {});
    }

    // Admin: Unblock user
    unblockUser(userId: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/admin/${userId}/unblock`, {});
    }
}
