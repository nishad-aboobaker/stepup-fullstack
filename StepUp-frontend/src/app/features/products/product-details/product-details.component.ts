import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ProductsService,
  Product,
} from '../../../core/services/products.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css'],
})
export class ProductDetailsComponent implements OnInit {
  product: Product | null = null;
  loading = true;

  constructor(
    private productsService: ProductsService,
    private route: ActivatedRoute,
    private router: Router,
    private cartService: CartService,
    private authService: AuthService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    const productId = this.route.snapshot.paramMap.get('id');

    if (productId) {
      this.productsService.getProductById(productId).subscribe({
        next: (product) => {
          this.product = product;
          this.loading = false;
        },
        error: (err) => {
          console.error('Failed to load product:', err);
          this.toastr.error('Product not found');
          this.loading = false;
        }
      });
    }
  }

  addToCart() {
    // Check if user is authenticated
    if (!this.authService.isAuthenticated()) {
      this.toastr.warning('Please login to add items to cart');
      this.router.navigate(['/auth/signin']);
      return;
    }

    if (this.product) {
      this.cartService.addToCart(this.product).subscribe({
        next: () => {
          this.toastr.success('Added to cart!');
        },
        error: (err) => {
          console.error('Failed to add to cart:', err);
          if (err.status === 401) {
            this.toastr.error('Please login to add items to cart');
            this.router.navigate(['/auth/signin']);
          } else {
            this.toastr.error('Failed to add to cart');
          }
        }
      });
    }
  }

  getImageUrl(thumbnail: string): string {
    return this.productsService.getImageUrl(thumbnail);
  }
}
