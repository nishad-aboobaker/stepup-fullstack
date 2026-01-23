import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsService, Product } from '../../../core/services/products.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-product-lists',
  templateUrl: './product-lists.component.html',
  styleUrls: ['./product-lists.component.css'],
})
export class ProductListsComponent implements OnInit, OnDestroy {
  private routeSub!: Subscription;
  allProducts: Product[] = [];
  filteredProducts: Product[] = [];
  paginatedProducts: Product[] = [];
  currentPage: number = 1;
  itemsPerPage: number = 10;
  totalPages: number = 0;
  searchTerm: string = '';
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
    this.loadProducts();
    this.routeSub = this.route.params.subscribe((params) => {
      this.filterProducts();
    });
  }

  ngOnDestroy(): void {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }

  loadProducts(): void {
    const category = this.route.snapshot.paramMap.get('category');

    const observable = category
      ? this.productsService.getProductsByCategory(category)
      : this.productsService.getProducts();

    observable.subscribe({
      next: (products) => {
        this.allProducts = products;
        this.filterProducts();
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load products:', err);
        this.toastr.error('Failed to load products');
        this.loading = false;
      }
    });
  }

  filterProducts() {
    let filtered = this.allProducts;

    // Filter by search term
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (p: Product) =>
          p.name.toLowerCase().startsWith(term)
      );
    }

    this.filteredProducts = filtered;
    this.updatePagination();
  }

  updatePagination() {
    this.totalPages = Math.ceil(
      this.filteredProducts.length / this.itemsPerPage
    );
    this.currentPage = 1;
    this.paginateProducts();
  }

  paginateProducts() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedProducts = this.filteredProducts.slice(startIndex, endIndex);
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.paginateProducts();
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.paginateProducts();
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.paginateProducts();
    }
  }

  addToCart(product: Product) {
    // Check if user is authenticated
    if (!this.authService.isAuthenticated()) {
      this.toastr.warning('Please login to add items to cart');
      this.router.navigate(['/auth/signin']);
      return;
    }

    this.cartService.addToCart(product).subscribe({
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

  getImageUrl(thumbnail: string): string {
    return this.productsService.getImageUrl(thumbnail);
  }
}
