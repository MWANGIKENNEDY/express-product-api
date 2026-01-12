// Re-export all model interfaces for easy access
export type { IProduct } from '../models/Product';
export type { IUser } from '../models/User';
export type { ISubscription } from '../models/Subscription';

// Common API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}