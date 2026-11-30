import { HttpClient, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PagedResult, QueryParams } from '../models/api.models';

export abstract class BaseApiService<
  TEntity,
  TCreateDto = Partial<TEntity>,
  TUpdateDto = Partial<TEntity>,
> {
  protected readonly http = inject(HttpClient);
  protected readonly baseUrl = environment.apiUrl;

  // Cada servicio hijo define su ruta relativa (ej: 'products', 'customers')
  protected abstract readonly endpoint: string;

  protected get url(): string {
    return `${this.baseUrl}/${this.endpoint}`;
  }

  getAll(params?: QueryParams): Observable<TEntity[]> {
    return this.http.get<TEntity[]>(this.url, {
      params: this.buildParams(params),
    });
  }

  getPaged(params?: QueryParams): Observable<PagedResult<TEntity>> {
    return this.http.get<PagedResult<TEntity>>(this.url, {
      params: this.buildParams(params),
    });
  }

  getById(id: number | string): Observable<TEntity> {
    return this.http.get<TEntity>(`${this.url}/${id}`);
  }

  create(payload: TCreateDto): Observable<TEntity> {
    return this.http.post<TEntity>(this.url, payload);
  }

  update(id: number | string, payload: TUpdateDto): Observable<TEntity> {
    return this.http.put<TEntity>(`${this.url}/${id}`, payload);
  }

  delete(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  // Detalle clave: HttpParams es INMUTABLE, por eso hay que reasignar "httpParams = httpParams.set(...)"
  protected buildParams(params?: QueryParams): HttpParams {
    let httpParams = new HttpParams();
    if (!params) return httpParams;

    for (const [key, value] of Object.entries(params)) {
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    }

    return httpParams;
  }
}