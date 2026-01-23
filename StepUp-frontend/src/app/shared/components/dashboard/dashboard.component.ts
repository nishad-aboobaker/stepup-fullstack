import { Component, OnInit, OnDestroy } from '@angular/core';
import { OrdersService, Order } from '../../../core/services/orders.service';
import { ProductsService, Product } from '../../../core/services/products.service';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  totalRevenue: number = 0;
  totalSales: number = 0;
  monthlyRevenue: number = 0;
  monthlySales: number = 0;

  // Order status counts
  totalPending: number = 0;
  totalShipped: number = 0;
  totalDelivered: number = 0;
  totalCancelled: number = 0;
  monthlyPending: number = 0;
  monthlyShipped: number = 0;
  monthlyDelivered: number = 0;
  monthlyCancelled: number = 0;

  // Chart data
  revenueTrend: number[] = [60, 80, 70, 90, 85, 95]; // Sample percentages for bar chart
  pieChartData: { pending: number; shipped: number; delivered: number; cancelled: number } = {
    pending: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  };
  monthLabels: string[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  pieChartGradient: string =
    'conic-gradient(#ff9500 0% 33%, #007aff 33% 66%, #34c759 66% 100%)';

  // Filters
  selectedMonth: number = new Date().getMonth();
  selectedYear: number = new Date().getFullYear();
  selectedCategory: string = 'all';

  // Available options
  months: { value: number; label: string }[] = [
    { value: 0, label: 'January' },
    { value: 1, label: 'February' },
    { value: 2, label: 'March' },
    { value: 3, label: 'April' },
    { value: 4, label: 'May' },
    { value: 5, label: 'June' },
    { value: 6, label: 'July' },
    { value: 7, label: 'August' },
    { value: 8, label: 'September' },
    { value: 9, label: 'October' },
    { value: 10, label: 'November' },
    { value: 11, label: 'December' },
  ];

  years: number[] = [];
  categories: string[] = ['all'];

  private updateSubscription: Subscription | null = null;
  private allOrders: Order[] = [];
  private allProducts: Product[] = [];

  constructor(
    private ordersService: OrdersService,
    private productsService: ProductsService
  ) {
    // Generate years from current year back to 2020
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= 2020; year--) {
      this.years.push(year);
    }
  }

  ngOnInit(): void {
    this.loadData();
    // Update stats every 30 seconds
    this.updateSubscription = interval(30000).subscribe(() => {
      this.loadData();
    });
  }

  ngOnDestroy(): void {
    if (this.updateSubscription) {
      this.updateSubscription.unsubscribe();
    }
  }

  private loadData(): void {
    // Load products
    this.productsService.getProducts().subscribe({
      next: (products) => {
        this.allProducts = products;
        this.updateCategories();
      },
      error: (err) => console.error('Failed to load products:', err)
    });

    // Load orders
    this.ordersService.getOrders().subscribe({
      next: (orders) => {
        this.allOrders = orders;
        this.updateStats();
      },
      error: (err) => console.error('Failed to load orders:', err)
    });
  }

  onFilterChange(): void {
    this.updateStats();
  }

  private updateCategories(): void {
    const categorySet = new Set<string>();

    this.allProducts.forEach((product) => {
      if (product.category) {
        categorySet.add(product.category);
      }
    });

    this.categories = ['all', ...Array.from(categorySet).sort()];
  }

  private updateStats(): void {
    // Reset all stats to 0
    this.totalRevenue = 0;
    this.totalSales = 0;
    this.totalPending = 0;
    this.totalShipped = 0;
    this.totalDelivered = 0;
    this.totalCancelled = 0;
    this.monthlyRevenue = 0;
    this.monthlySales = 0;
    this.monthlyPending = 0;
    this.monthlyShipped = 0;
    this.monthlyDelivered = 0;
    this.monthlyCancelled = 0;

    // Calculate total stats (all time, all categories)
    for (const order of this.allOrders) {
      this.totalRevenue += order.total;
      this.totalSales++;

      // Count by status
      if (order.status === 'Pending') this.totalPending++;
      else if (order.status === 'Shipped') this.totalShipped++;
      else if (order.status === 'Delivered') this.totalDelivered++;
      else if (order.status === 'Cancelled') this.totalCancelled++;
    }

    // Calculate monthly stats (filtered by month, year, and optionally category)
    for (const order of this.allOrders) {
      const orderDate = new Date(order.orderDate);
      const isInSelectedMonth = orderDate.getMonth() === this.selectedMonth;
      const isInSelectedYear = orderDate.getFullYear() === this.selectedYear;

      // Check if order matches selected month and year
      if (!isInSelectedMonth || !isInSelectedYear) {
        continue; // Skip this order
      }

      // Check category filter
      if (this.selectedCategory !== 'all') {
        const hasMatchingCategory = order.items.some(
          (item) => item.category === this.selectedCategory
        );
        if (!hasMatchingCategory) {
          continue; // Skip this order
        }
      }

      // This order matches all filters, count it
      this.monthlyRevenue += order.total;
      this.monthlySales++;

      // Count by status
      if (order.status === 'Pending') this.monthlyPending++;
      else if (order.status === 'Shipped') this.monthlyShipped++;
      else if (order.status === 'Delivered') this.monthlyDelivered++;
      else if (order.status === 'Cancelled') this.monthlyCancelled++;
    }

    // Update chart data
    this.updateChartData();
  }

  private updateChartData(): void {
    // Update pie chart data with current totals
    this.pieChartData = {
      pending: this.totalPending,
      shipped: this.totalShipped,
      delivered: this.totalDelivered,
      cancelled: this.totalCancelled,
    };

    // Calculate pie chart gradient based on actual data
    const total = this.totalPending + this.totalShipped + this.totalDelivered;
    if (total > 0) {
      const pendingPercent = (this.totalPending / total) * 100;
      const shippedPercent = (this.totalShipped / total) * 100;
      const deliveredPercent = (this.totalDelivered / total) * 100;
      this.pieChartGradient = `conic-gradient(#ff9500 0% ${pendingPercent}%, #007aff ${pendingPercent}% ${pendingPercent + shippedPercent
        }%, #34c759 ${pendingPercent + shippedPercent}% 100%)`;
    }

    // Generate dynamic revenue trend based on all 12 months of the current year
    const currentDate = new Date();
    const revenueData: number[] = [];
    const monthLabels: string[] = [];
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];

    for (let i = 11; i >= 0; i--) {
      const targetMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - i,
        1
      );
      const monthOrders = this.allOrders.filter((order: Order) => {
        const orderDate = new Date(order.orderDate);
        return (
          orderDate.getMonth() === targetMonth.getMonth() &&
          orderDate.getFullYear() === targetMonth.getFullYear()
        );
      });

      const monthRevenue = monthOrders.reduce(
        (sum: number, order: Order) => sum + order.total,
        0
      );
      // Convert to percentage (assuming max revenue is 10k for scaling)
      const percentage = Math.min((monthRevenue / 10000) * 100, 100);
      revenueData.push(Math.max(percentage, 10)); // Minimum 10% to show some activity

      // Update month labels
      monthLabels.push(monthNames[targetMonth.getMonth()]);
    }

    this.revenueTrend = revenueData;
    this.monthLabels = monthLabels;
  }
}
