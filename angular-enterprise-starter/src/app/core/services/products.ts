import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { BaseApiService } from './base-api';

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
}

// Forma real del JSON que devuelve https://dummyjson.com/products
interface DummyProductsResponse {
  products: {
    id: number;
    title: string;
    category: string;
    price: number;
    stock: number;
  }[];
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class ProductsService extends BaseApiService<Product> {
  protected override readonly endpoint = 'products';

  // Ejemplo real de transformación con RxJS map() (como .Select() en LINQ)
  getCatalog(limit = 15): Observable<Product[]> {
    return this.http
      .get<DummyProductsResponse>(this.url, {
        params: this.buildParams({ limit }),
      })
      .pipe(
        map((response) =>
          response.products.map((item) => ({
            id: item.id,
            name: item.title,
            category: item.category,
            price: item.price,
            stock: item.stock,
          }))
        )
      );
  }
}