import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  _id?: string;
  id?: number;
  name: string;
  brand: string;
  category: string;
  description: string;
  rating: number;
  price: number;
  stock: number;
  thumbnail: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private apiUrl = 'http://localhost:5000/products';

  constructor(private http: HttpClient) { }

  // Get all products
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  // Get single product by ID
  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  // Get products by category
  getProductsByCategory(category: string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/category/${category}`);
  }

  // Admin: Create product
  createProduct(formData: FormData): Observable<any> {
    return this.http.post(this.apiUrl, formData);
  }

  // Admin: Update product
  updateProduct(id: string, formData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, formData);
  }

  // Admin: Delete product
  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Helper method to get full image URL
  getImageUrl(thumbnail: string): string {
    if (!thumbnail) return '';
    if (thumbnail.startsWith('http')) return thumbnail;
    // Check for both /uploads and uploads (with or without leading slash)
    if (thumbnail.startsWith('/uploads') || thumbnail.startsWith('uploads')) {
      // Remove leading slash if present, then construct URL
      const cleanPath = thumbnail.startsWith('/') ? thumbnail : `/${thumbnail}`;
      return `http://localhost:5000${cleanPath}`;
    }
    return `http://localhost:5000/uploads/${thumbnail}`;
  }
}
