import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import {
  ProductsService,
  Product,
} from 'src/app/core/services/products.service';

@Component({
  selector: 'app-update-product',
  templateUrl: './update-product.component.html',
  styleUrls: ['./update-product.component.css'],
})
export class UpdateProductComponent implements OnInit {
  productForm: FormGroup;
  product: Product | undefined;
  productId: string = '';
  selectedFile: File | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private productsService: ProductsService,
    private toastr: ToastrService
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      brand: ['', Validators.required],
      category: ['', Validators.required],
      description: ['', Validators.required],
      rating: [0, [Validators.required, Validators.min(0), Validators.max(5)]],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.productId = id;
      this.productsService.getProductById(id).subscribe({
        next: (product) => {
          this.product = product;
          this.productForm.patchValue(product);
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

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  onSubmit(): void {
    if (this.productForm.valid && this.productId) {
      const formData = new FormData();
      Object.keys(this.productForm.value).forEach(key => {
        formData.append(key, this.productForm.value[key]);
      });

      if (this.selectedFile) {
        formData.append('thumbnail', this.selectedFile);
      }

      this.productsService.updateProduct(this.productId, formData).subscribe({
        next: (res) => {
          this.toastr.success('Product updated successfully!', 'Success');
          this.router.navigate(['/products/product-management']);
        },
        error: (err) => {
          this.toastr.error('Failed to update product', 'Error');
          console.error(err);
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/products/product-management']);
  }

  getImageUrl(thumbnail: string): string {
    return this.productsService.getImageUrl(thumbnail);
  }
}
