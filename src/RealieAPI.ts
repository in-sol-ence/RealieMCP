import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import path from "path";
import { fileURLToPath } from "url";
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// Interface definitions
interface RealieConfig {
  apiKey: string;
  baseURL?: string;
}

interface PropertySearchParams {
  page?: number;
  limit?: number;
}

interface AddressLookupParams {
  address: string;
  state: string;
}

interface ParcelLookupParams {
  parcelId: string;
}

interface OwnerSearchParams {
  ownerName: string;
}

interface LocationSearchParams {
  latitude: number;
  longitude: number;
  radius: number;
}

interface PremiumOwnerSearchParams extends OwnerSearchParams {
  // Add premium search specific parameters
}

interface PremiumComparablesSearchParams {
  propertyId: string;
  // Add other comparable search parameters
}

class RealieAPI {
  private client: AxiosInstance;
  private static readonly DEFAULT_BASE_URL = 'https://app.realie.ai/api/';
  private static readonly RATE_LIMIT = 1200; // requests per minute

  constructor(config: RealieConfig) {
    this.client = axios.create({
      baseURL: config.baseURL || RealieAPI.DEFAULT_BASE_URL,
      headers: {
        'Authorization': config.apiKey
      },
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      response => response,
      error => {
        if (error.response) {
          switch (error.response.status) {
            case 429:
              throw new Error('Rate limit exceeded. Please wait before making more requests.');
            case 401:
              throw new Error('Invalid API key. Please check your credentials.');
            case 403:
              throw new Error('Access forbidden. Please check your subscription plan.');
            default:
              throw new Error(`API request failed: ${error.response.data.message || error.message}`);
          }
        }
        throw error;
      }
    );
  }

  /**
   * Search for properties with pagination
   */
  async searchProperties(params: PropertySearchParams = {}) {
    const response = await this.client.get('/public/property/search/', { params });
    return response.data;
  }

  /**
   * Look up property by address
   */
  async lookupByAddress(params: AddressLookupParams) {
    const response = await this.client.get('/public/property/address/', { params });
    return response.data;
  }

  /**
   * Look up property by parcel ID
   */
  async lookupByParcelId(params: ParcelLookupParams) {
    const response = await this.client.get('/public/property/parcel/', { params });
    return response.data;
  }

  /**
   * Search properties by owner
   */
  async searchByOwner(params: OwnerSearchParams) {
    const response = await this.client.get('/public/property/owner/', { params });
    return response.data;
  }

  /**
   * Search properties by location (lat/long/radius)
   */
  async searchByLocation(params: LocationSearchParams) {
    const response = await this.client.get('/public/property/location/', { params });
    return response.data;
  }

  /**
   * Premium owner search with advanced capabilities
   */
  async premiumOwnerSearch(params: PremiumOwnerSearchParams) {
    const response = await this.client.get('/public/property/premium/owner/', { params });
    return response.data;
  }

  /**
   * Search for comparable properties
   */
  async searchComparables(params: PremiumComparablesSearchParams) {
    const response = await this.client.get('/public/property/premium/comparables/', { params });
    return response.data;
  }
}

export default RealieAPI; 