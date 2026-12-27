import { apiRequest } from '../../../../lib/api/client';// adjust path to your client file
import { API_ENDPOINTS } from '../../../../lib/api/endpoints';// or use string paths directly
import type {
  AddProductReferenceData,
  CreateProductResponse,
} from '../types';

export const addProductService = {
  async fetchReferenceData(): Promise<AddProductReferenceData> {
    return apiRequest<AddProductReferenceData>(
      API_ENDPOINTS.productReferenceData, // e.g. 'api/v1/catalog/products/reference-data/'
      {
        method: 'GET',
        cache: 'no-store',
      }
    );
  },

  async createProduct(formData: FormData): Promise<CreateProductResponse> {
    return apiRequest<CreateProductResponse>(
      API_ENDPOINTS.products, // e.g. 'api/v1/catalog/products/'
      {
        method: 'POST',
        body: formData, // FormData -> client.ts leaves Content-Type unset
      }
    );
  },
};