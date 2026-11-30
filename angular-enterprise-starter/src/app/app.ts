import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Card } from './shared/components/card/card';
import { Loader } from './shared/components/loader/loader';
import { Modal } from './shared/components/modal/modal';
import { DataTable, TableColumn } from './shared/components/data-table/data-table';
import { Product, ProductsService } from './core/services/products';

@Component({
  selector: 'app-root',
  imports: [MainLayout, Card, Loader, Modal, DataTable],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  // Inyección de dependencias moderna (sin constructor)
  private readonly productsService = inject(ProductsService);

  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly searchTerm = signal('');
  protected readonly selectedProduct = signal<Product | null>(null);
  protected readonly products = signal<Product[]>([]);

  protected readonly columns: TableColumn<Product>[] = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Producto' },
    { key: 'category', label: 'Categoría' },
    {
      key: 'price',
      label: 'Precio',
      format: (row) => `USD ${row.price.toFixed(2)}`,
    },
    {
      key: 'stock',
      label: 'Stock',
      format: (row) => (row.stock > 0 ? `${row.stock} u.` : 'Sin stock'),
    },
  ];

  protected readonly filteredProducts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return this.products();

    return this.products().filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term)
    );
  });

  protected readonly isModalOpen = computed(() => this.selectedProduct() !== null);

  protected readonly totalInventoryValue = computed(() =>
    this.filteredProducts().reduce((acc, item) => acc + item.price * item.stock, 0)
  );

  ngOnInit(): void {
    this.loadProducts();
  }

  protected loadProducts(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.productsService
      .getCatalog(15)
      .pipe(
        catchError((err) => {
          console.error('Error al consultar la API:', err);
          this.errorMessage.set(
            'No se pudieron cargar los productos. Verificá tu conexión o la URL de la API.'
          );
          // of([]) devuelve un Observable seguro con un array vacío para no romper la suscripción
          return of<Product[]>([]);
        }),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe((data) => {
        this.products.set(data);
      });
  }

  protected onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
  }

  protected openProductDetail(product: Product): void {
    this.selectedProduct.set(product);
  }

  protected closeModal(): void {
    this.selectedProduct.set(null);
  }
}