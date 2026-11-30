// Parámetros genéricos para query strings (?page=1&pageSize=10&search=cafe)
export type QueryParams = Record<string, string | number | boolean | null | undefined>;

// Contrato estándar de paginación (equivalente a tu PagedResult<T> en C#)
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

// Estándar RFC 7807 de errores en ASP.NET Core Web API
export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
}