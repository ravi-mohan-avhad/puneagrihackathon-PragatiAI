import axios from 'axios';
import {
  CropCalendarRequest,
  CropCalendarResponse,
  SupportedCrop,
  Location,
  SatelliteData,
  ApiError,
  SOSEmergencyRequest,
  SOSResponse,
  EmergencyRecommendations,
  EmergencyResourcesResponse,
  EmergencyStatus,
  SustainablePracticesRequest,
  SustainablePracticesResponse,
  SustainablePractice,
  PracticeCategory,
  PracticeImpactAssessment,
  SustainabilityAssessment,
  DebtData,
  DebtAnalysisResponse,
  LocationData,
  CounselingResourcesResponse,
  BudgetTemplateResponse,
  SchemeEligibilityResponse,
  InterestRatesResponse,
  MarketIndicatorsResponse,
  QuickCheckData,
  QuickCheckResponse,
  HealthMonitoringResponse,
  CropDamageReport,
  CropDamageResponse,
  CropDamageListResponse,
  CropDamageFilters,
  ReliefApplication,
  ReliefApplicationResponse,
  ReliefApplicationsListResponse,
  ReliefAppeal,
  ReliefAppealResponse,
  ReliefAppealEligibility,
  ReliefDashboardStats,
  ReliefConstants
} from '../types';

// Authentication Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  farmName?: string;
  farmSize?: string;
  location?: string;
  state?: string;
  district?: string;
  primaryCrop?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    user: {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      farmName?: string;
      farmSize?: number;
      location?: string;
      state?: string;
      district?: string;
      primaryCrop?: string;
    };
  };
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  farmName?: string;
  farmSize?: number;
  location?: string;
  state?: string;
  district?: string;
  primaryCrop?: string;
  createdAt?: string;
  lastLogin?: string;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Token management
const TOKEN_KEY = 'agriguru_token';

export const getAuthToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const removeAuthToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

// Request interceptor for logging and auth
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    
    // Add auth token to requests
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, remove it
      removeAuthToken();
      // Optionally redirect to login page
      window.location.href = '/login';
    }
    
    if (error.response) {
      console.error('API Error Response:', error.response.data);
    } else if (error.request) {
      console.error('API Network Error:', error.request);
    } else {
      console.error('API Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// Authentication API
export class AuthAPI {
  /**
   * User registration
   */
  static async register(request: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>(
        '/api/auth/register',
        request
      );
      
      // Store token if registration successful
      if (response.data.success && response.data.data?.token) {
        setAuthToken(response.data.data.token);
      }
      
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  /**
   * User login
   */
  static async login(request: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>(
        '/api/auth/login',
        request
      );
      
      // Store token if login successful
      if (response.data.success && response.data.data?.token) {
        setAuthToken(response.data.data.token);
      }
      
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  }

  /**
   * User logout
   */
  static async logout(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post('/api/auth/logout');
      removeAuthToken();
      return response.data;
    } catch (error: any) {
      // Remove token even if logout request fails
      removeAuthToken();
      return {
        success: true,
        message: 'Logged out successfully',
      };
    }
  }

  /**
   * Get current user profile
   */
  static async getCurrentUser(): Promise<{ success: boolean; data?: { user: User }; message?: string }> {
    try {
      const response = await apiClient.get('/api/auth/me');
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      return {
        success: false,
        message: 'Failed to get user profile',
      };
    }
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    const token = getAuthToken();
    return !!token;
  }
}

export class CropCalendarAPI {
  /**
   * Generate crop calendar based on user inputs
   */
  static async generateCropCalendar(
    request: CropCalendarRequest
  ): Promise<CropCalendarResponse> {
    try {
      const response = await apiClient.post<CropCalendarResponse>(
        '/api/crop-calendar/generate',
        request
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data as ApiError;
      }
      return {
        success: false,
        error: 'Network Error',
        message: 'Failed to connect to the server. Please check your connection.',
      };
    }
  }

  /**
   * Get list of supported crop types
   */
  static async getSupportedCrops(): Promise<{ success: boolean; data?: SupportedCrop[]; error?: string }> {
    try {
      const response = await apiClient.get('/api/crop-calendar/crops');
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      return {
        success: false,
        error: 'Failed to fetch supported crops',
      };
    }
  }

  /**
   * Validate if location is suitable for agriculture
   */
  static async validateLocation(location: Location): Promise<{
    success: boolean;
    data?: {
      isValid: boolean;
      suitabilityScore: number;
      warnings: string[];
      recommendations: string[];
    };
    error?: string;
  }> {
    try {
      const response = await apiClient.post('/api/crop-calendar/validate-location', {
        location,
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      return {
        success: false,
        error: 'Failed to validate location',
      };
    }
  }

  /**
   * Get current satellite data for a location
   */
  static async getCurrentSatelliteData(location: Location): Promise<{
    success: boolean;
    data?: SatelliteData;
    error?: string;
  }> {
    try {
      const response = await apiClient.post('/api/satellite-data/current', {
        location,
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      return {
        success: false,
        error: 'Failed to fetch satellite data',
      };
    }
  }

  /**
   * Get historical satellite data
   */
  static async getHistoricalSatelliteData(
    location: Location,
    startDate: string,
    endDate: string
  ): Promise<{
    success: boolean;
    data?: any;
    error?: string;
  }> {
    try {
      const response = await apiClient.post('/api/satellite-data/historical', {
        location,
        startDate,
        endDate,
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      return {
        success: false,
        error: 'Failed to fetch historical data',
      };
    }
  }

  /**
   * Health check API endpoint
   */
  static async healthCheck(): Promise<{ status: string; message: string; timestamp: string }> {
    try {
      const response = await apiClient.get('/health');
      return response.data;
    } catch (error) {
      throw new Error('API health check failed');
    }
  }

  // SOS Emergency Services
  
  /**
   * Submit SOS emergency request
   */
  static async submitSOSEmergency(emergencyData: SOSEmergencyRequest): Promise<SOSResponse> {
    try {
      const response = await apiClient.post('/api/sos/submit', emergencyData);
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to submit emergency request');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to submit emergency request');
    }
  }

  /**
   * Get emergency recommendations
   */
  static async getEmergencyRecommendations(params: {
    emergencyType: string;
    severity: string;
    location: Location;
    cropType?: string;
    description: string;
  }): Promise<EmergencyRecommendations> {
    try {
      const response = await apiClient.post('/api/sos/recommendations', params);
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to get recommendations');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get emergency recommendations');
    }
  }

  /**
   * Get nearby emergency resources
   */
  static async getNearbyResources(
    location: Location,
    resourceType?: string,
    radius?: number
  ): Promise<EmergencyResourcesResponse> {
    try {
      const response = await apiClient.post('/api/sos/resources', {
        location,
        resourceType,
        radius
      });
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to get nearby resources');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get nearby resources');
    }
  }

  /**
   * Get emergency status
   */
  static async getEmergencyStatus(emergencyId: string): Promise<EmergencyStatus> {
    try {
      const response = await apiClient.get(`/api/sos/status/${emergencyId}`);
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Emergency not found');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get emergency status');
    }
  }

  /**
   * Get sustainable practice recommendations
   */
  static async getSustainablePracticeRecommendations(
    location: Location, 
    landSize: number, 
    cropTypes?: string[], 
    budget?: number,
    currentPractices?: string[]
  ): Promise<SustainablePracticesResponse> {
    try {
      const response = await apiClient.get('/api/sustainable-practices/recommendations', {
        params: { 
          latitude: location.latitude, 
          longitude: location.longitude, 
          landSize,
          cropTypes: cropTypes?.join(','),
          budget,
          currentPractices: currentPractices?.join(',')
        }
      });
      
      // Return the data directly since the type expects the content, not the wrapper
      if (response.data.success && response.data.data) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to get recommendations');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get sustainable practice recommendations');
    }
  }

  /**
   * Get details for a specific sustainable practice
   */
  static async getSustainablePracticeDetails(practiceId: string): Promise<SustainablePractice> {
    try {
      const response = await apiClient.get(`/api/sustainable-practices/details/${practiceId}`);
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Practice not found');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get practice details');
    }
  }

  /**
   * Get practice categories
   */
  static async getPracticeCategories(): Promise<PracticeCategory[]> {
    try {
      const response = await apiClient.get('/api/sustainable-practices/categories');
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to get categories');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get practice categories');
    }
  }

  /**
   * Get impact assessment for selected practices
   */
  static async getImpactAssessment(
    practiceIds: string[], 
    farmDetails: any
  ): Promise<PracticeImpactAssessment> {
    try {
      const response = await apiClient.post('/api/sustainable-practices/impact-assessment', {
        practiceIds,
        farmDetails
      });
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to assess impact');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get impact assessment');
    }
  }

  /**
   * Get filtered practices based on criteria
   */
  static async getFilteredPractices(filters: any): Promise<SustainablePractice[]> {
    try {
      const response = await apiClient.get('/api/sustainable-practices/filter', { params: filters });
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to filter practices');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get filtered practices');
    }
  }

  /**
   * Get sustainability assessment
   */
  static async getSustainabilityAssessment(
    farmData: any, 
    currentPractices: string[]
  ): Promise<SustainabilityAssessment> {
    try {
      const response = await apiClient.post('/api/sustainable-practices/assessment', {
        farmData,
        currentPractices
      });
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to generate assessment');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get sustainability assessment');
    }
  }

  /**
   * Get quick sustainability assessment
   */
  static async getQuickSustainabilityAssessment(
    farmData: any, 
    currentPractices: string[]
  ): Promise<SustainabilityAssessment> {
    try {
      const response = await apiClient.post('/api/sustainable-practices/quick-assessment', {
        farmData,
        currentPractices
      });
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to generate quick assessment');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to get quick sustainability assessment');
    }
  }

  // ========== Weather API Methods ==========

  /**
   * Get current weather conditions for a location
   */
  static async getCurrentWeather(latitude: number, longitude: number): Promise<any> {
    try {
      const response = await apiClient.get(`/api/weather/current`, {
        params: { latitude, longitude }
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to get current weather');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch current weather data');
    }
  }

  /**
   * Get weather forecast for a location
   */
  static async getWeatherForecast(latitude: number, longitude: number, days: number = 7): Promise<any> {
    try {
      const response = await apiClient.get(`/api/weather/forecast`, {
        params: { latitude, longitude, days }
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to get weather forecast');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch weather forecast data');
    }
  }

  /**
   * Get comprehensive weather data (current + forecast)
   */
  static async getComprehensiveWeatherData(latitude: number, longitude: number, days: number = 7): Promise<any> {
    try {
      console.log(`🌍 Fetching comprehensive weather data for: ${latitude}, ${longitude} (${days} days)`);
      
      // Add cache-busting parameter
      const cacheBuster = new Date().getTime();
      
      const response = await apiClient.get(`/api/weather/comprehensive`, {
        params: { 
          latitude, 
          longitude, 
          days,
          _t: cacheBuster // Cache buster
        }
      });

      console.log('📊 Raw API response:', response.data);

      if (response.data.success) {
        console.log('✅ Weather data retrieved successfully');
        console.log('🌤️ Current weather:', response.data.data.current);
        console.log('🌦️ Weather description:', response.data.data.current?.weather?.description);
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to get comprehensive weather data');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch comprehensive weather data');
    }
  }

  /**
   * Get weather for multiple locations
   */
  static async getBulkWeatherData(locations: Array<{latitude: number, longitude: number, name?: string}>, includeForeast: boolean = false, forecastDays: number = 7): Promise<any> {
    try {
      const response = await apiClient.post(`/api/weather/bulk-locations`, {
        locations,
        includeForeast,
        forecastDays
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to get bulk weather data');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch bulk weather data');
    }
  }

  // ========== Crop Damage Reporting API Methods ==========

  /**
   * Submit a new crop damage report
   */
  static async submitCropDamageReport(report: CropDamageReport): Promise<CropDamageResponse> {
    try {
      const response = await apiClient.post('/api/crop-damage/submit', report);
      
      if (response.data.success) {
        return response.data;
      } else {
        throw new Error(response.data.message || 'Failed to submit crop damage report');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to submit crop damage report');
    }
  }

  /**
   * Get crop damage report by ID
   */
  static async getCropDamageReport(reportId: string): Promise<{ success: boolean; data?: CropDamageReport; message: string }> {
    try {
      const response = await apiClient.get(`/api/crop-damage/report/${reportId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch crop damage report');
    }
  }

  /**
   * Get list of crop damage reports with filtering
   */
  static async getCropDamageReports(
    filters?: CropDamageFilters,
    page: number = 1,
    pageSize: number = 10
  ): Promise<CropDamageListResponse> {
    try {
      const response = await apiClient.post('/api/crop-damage/reports', {
        filters,
        page,
        pageSize
      });
      
      if (response.data.success) {
        return response.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch crop damage reports');
      }
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch crop damage reports');
    }
  }

  /**
   * Update crop damage report status
   */
  static async updateCropDamageStatus(
    reportId: string, 
    status: string, 
    remarks?: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.patch(`/api/crop-damage/report/${reportId}/status`, {
        status,
        remarks
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to update crop damage report status');
    }
  }

  /**
   * Upload images for crop damage report
   */
  static async uploadCropDamageImages(
    reportId: string, 
    images: File[]
  ): Promise<{ success: boolean; data?: any; message: string }> {
    try {
      const formData = new FormData();
      images.forEach((image, index) => {
        formData.append(`images`, image);
      });

      const response = await apiClient.post(
        `/api/crop-damage/report/${reportId}/images`, 
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to upload crop damage images');
    }
  }

  /**
   * Get crop damage statistics
   */
  static async getCropDamageStatistics(
    filters?: CropDamageFilters
  ): Promise<{ success: boolean; data?: any; message: string }> {
    try {
      const response = await apiClient.post('/api/crop-damage/statistics', { filters });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch crop damage statistics');
    }
  }

  /**
   * Track crop damage report status
   */
  static async trackCropDamageReport(trackingNumber: string): Promise<{ success: boolean; data?: any; message: string }> {
    try {
      const response = await apiClient.get(`/api/crop-damage/track/${trackingNumber}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to track crop damage report');
    }
  }
}

// ==========================================
// CROP DAMAGE RELIEF API
// ==========================================

export class CropDamageReliefAPI {
  /**
   * Submit a crop damage relief application
   */
  static async submitApplication(application: ReliefApplication): Promise<ReliefApplicationResponse> {
    try {
      const response = await apiClient.post('/api/crop-damage-relief/apply', application);
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to submit relief application');
    }
  }

  /**
   * Get a relief application by ID
   */
  static async getApplication(id: string): Promise<{ success: boolean; data?: ReliefApplication }> {
    try {
      const response = await apiClient.get(`/api/crop-damage-relief/application/${encodeURIComponent(id)}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to fetch application');
    }
  }

  /**
   * Get applications list with filters and pagination
   */
  static async getApplications(
    filters?: Record<string, any>,
    page = 1,
    pageSize = 10
  ): Promise<ReliefApplicationsListResponse> {
    try {
      const response = await apiClient.post('/api/crop-damage-relief/applications', {
        filters, page, pageSize
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to fetch applications');
    }
  }

  /**
   * Update application status (Admin)
   */
  static async updateApplicationStatus(
    id: string, status: string, changedBy?: string, reason?: string
  ): Promise<{ success: boolean; data?: ReliefApplication }> {
    try {
      const response = await apiClient.patch(
        `/api/crop-damage-relief/application/${encodeURIComponent(id)}/status`,
        { status, changedBy, reason }
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to update application status');
    }
  }

  /**
   * Submit a relief appeal
   */
  static async submitAppeal(appeal: ReliefAppeal): Promise<ReliefAppealResponse> {
    try {
      const response = await apiClient.post('/api/crop-damage-relief/appeal', appeal);
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to submit appeal');
    }
  }

  /**
   * Get appeals for an application
   */
  static async getAppeals(applicationId: string): Promise<{ success: boolean; data?: ReliefAppeal[] }> {
    try {
      const response = await apiClient.get(
        `/api/crop-damage-relief/application/${encodeURIComponent(applicationId)}/appeals`
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to fetch appeals');
    }
  }

  /**
   * Get eligible appeal types for an application
   */
  static async getEligibleAppeals(applicationId: string): Promise<{ success: boolean; data?: ReliefAppealEligibility }> {
    try {
      const response = await apiClient.get(
        `/api/crop-damage-relief/application/${encodeURIComponent(applicationId)}/eligible-appeals`
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to check appeal eligibility');
    }
  }

  /**
   * Get dashboard stats
   */
  static async getDashboard(): Promise<{ success: boolean; data?: ReliefDashboardStats }> {
    try {
      const response = await apiClient.get('/api/crop-damage-relief/dashboard');
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to fetch dashboard');
    }
  }

  /**
   * Get reminders
   */
  static async getReminders(): Promise<{ success: boolean; data?: any[] }> {
    try {
      const response = await apiClient.get('/api/crop-damage-relief/reminders');
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to fetch reminders');
    }
  }

  /**
   * Get constants (districts, crop types, etc.)
   */
  static async getConstants(): Promise<{ success: boolean; data?: ReliefConstants }> {
    try {
      const response = await apiClient.get('/api/crop-damage-relief/constants');
      return response.data;
    } catch (error: any) {
      if (error.response?.data) return error.response.data;
      throw new Error('Failed to fetch constants');
    }
  }
}

export default CropCalendarAPI;

// Government Schemes API
export class GovernmentSchemesAPI {
  /**
   * Get all government schemes
   */
  static async getAllSchemes(): Promise<any> {
    try {
      const response = await apiClient.get('/api/government-schemes/');
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch government schemes');
    }
  }

  /**
   * Get scheme by ID
   */
  static async getSchemeById(schemeId: string | number): Promise<any> {
    try {
      const response = await apiClient.get(`/api/government-schemes/${schemeId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch scheme details');
    }
  }

  /**
   * Search schemes by keyword
   */
  static async searchSchemes(query: string): Promise<any> {
    try {
      const response = await apiClient.get(`/api/government-schemes/search/${encodeURIComponent(query)}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to search schemes');
    }
  }

  /**
   * Filter schemes by category
   */
  static async filterByCategory(category: string): Promise<any> {
    try {
      const response = await apiClient.get(`/api/government-schemes/category/${encodeURIComponent(category)}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to filter schemes by category');
    }
  }

  /**
   * Filter schemes by priority
   */
  static async filterByPriority(priority: string): Promise<any> {
    try {
      const response = await apiClient.get(`/api/government-schemes/priority/${priority}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to filter schemes by priority');
    }
  }

  /**
   * Get high priority schemes
   */
  static async getHighPrioritySchemes(): Promise<any> {
    try {
      const response = await apiClient.get('/api/government-schemes/filters/high-priority');
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch high priority schemes');
    }
  }

  /**
   * Get emergency schemes with contact numbers
   */
  static async getEmergencySchemes(): Promise<any> {
    try {
      const response = await apiClient.get('/api/government-schemes/filters/emergency');
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch emergency schemes');
    }
  }

  /**
   * Get scheme statistics
   */
  static async getSchemeStatistics(): Promise<any> {
    try {
      const response = await apiClient.get('/api/government-schemes/analytics/statistics');
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch scheme statistics');
    }
  }

  /**
   * Filter schemes by eligibility criteria
   */
  static async filterByEligibility(eligibilityKeywords: string[]): Promise<any> {
    try {
      const response = await apiClient.post('/api/government-schemes/filters/eligibility', {
        eligibilityKeywords
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to filter schemes by eligibility');
    }
  }
}

/**
 * Mandi Data API - Indian Government Market Data
 */
export class MandiDataAPI {
  /**
   * Get mandi prices for specific commodity
   */
  static async getMandiPrices(commodity: string, state?: string, district?: string): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (state) params.append('state', state);
      if (district) params.append('district', district);
      
      const queryString = params.toString();
      const url = `/api/mandi-data/prices/${commodity}${queryString ? `?${queryString}` : ''}`;
      
      const response = await apiClient.get(url);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch mandi prices');
    }
  }

  /**
   * Get market trends for commodity
   */
  static async getMarketTrends(commodity: string, state?: string, days: number = 30): Promise<any> {
    try {
      const params = new URLSearchParams();
      if (state) params.append('state', state);
      params.append('days', days.toString());
      
      const response = await apiClient.get(`/api/mandi-data/trends/${commodity}?${params.toString()}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch market trends');
    }
  }

  /**
   * Get nearby mandis for location
   */
  static async getNearbyMandis(latitude: number, longitude: number, radius: number = 50): Promise<any> {
    try {
      const response = await apiClient.get('/api/mandi-data/nearby', {
        params: { latitude, longitude, radius }
      });
      // Return the data array from the nested structure
      return response.data.data?.data || [];
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch nearby mandis');
    }
  }

  /**
   * Get supported commodities
   */
  static async getSupportedCommodities(): Promise<any> {
    try {
      const response = await apiClient.get('/api/mandi-data/commodities');
      // Return the data array from the response
      return response.data.data || [];
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch commodities');
    }
  }

  /**
   * Get mandi data by location (latitude/longitude)
   */
  static async getMandiDataByLocation(latitude: number, longitude: number, commodity: string = 'wheat'): Promise<any> {
    try {
      const response = await apiClient.get('/api/mandi-data/location', {
        params: { latitude, longitude, commodity }
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch location-based mandi data');
    }
  }
}

/**
 * Debt Counseling API methods
 */
class DebtCounselingAPI {
  /**
   * Analyze debt profile and get comprehensive recommendations
   */
  static async analyzeDebtProfile(farmerId: string, debtData: DebtData): Promise<DebtAnalysisResponse> {
    try {
      const response = await apiClient.post('/api/debt-counseling/analyze', {
        farmerId,
        debtData
      });
      return response.data;
    } catch (error: any) {
      console.error('Error analyzing debt profile:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to analyze debt profile');
    }
  }

  /**
   * Get counseling resources by location
   */
  static async getCounselingResources(location: LocationData): Promise<CounselingResourcesResponse> {
    try {
      const response = await apiClient.get('/api/debt-counseling/resources', {
        params: location
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching counseling resources:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch counseling resources');
    }
  }

  /**
   * Generate personalized budget template
   */
  static async generateBudgetTemplate(debtData: DebtData): Promise<BudgetTemplateResponse> {
    try {
      const response = await apiClient.post('/api/debt-counseling/budget-template', {
        debtData
      });
      return response.data;
    } catch (error: any) {
      console.error('Error generating budget template:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to generate budget template');
    }
  }

  /**
   * Check scheme eligibility
   */
  static async checkSchemeEligibility(debtData: DebtData): Promise<SchemeEligibilityResponse> {
    try {
      const response = await apiClient.post('/api/debt-counseling/check-schemes', {
        debtData
      });
      return response.data;
    } catch (error: any) {
      console.error('Error checking scheme eligibility:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to check scheme eligibility');
    }
  }

  /**
   * Get current interest rates
   */
  static async getCurrentInterestRates(): Promise<InterestRatesResponse> {
    try {
      const response = await apiClient.get('/api/debt-counseling/interest-rates');
      return response.data;
    } catch (error: any) {
      console.error('Error fetching interest rates:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch interest rates');
    }
  }

  /**
   * Get agricultural market indicators
   */
  static async getMarketIndicators(): Promise<MarketIndicatorsResponse> {
    try {
      const response = await apiClient.get('/api/debt-counseling/market-indicators');
      return response.data;
    } catch (error: any) {
      console.error('Error fetching market indicators:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch market indicators');
    }
  }

  /**
   * Quick debt health check
   */
  static async quickHealthCheck(quickData: QuickCheckData): Promise<QuickCheckResponse> {
    try {
      const response = await apiClient.post('/api/debt-counseling/quick-check', quickData);
      return response.data;
    } catch (error: any) {
      console.error('Error in quick health check:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to perform quick health check');
    }
  }

  /**
   * Get health monitoring data
   */
  static async getHealthMonitoring(farmerId: string): Promise<HealthMonitoringResponse> {
    try {
      const response = await apiClient.get(`/api/debt-counseling/health-monitor/${farmerId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching health monitoring:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch health monitoring data');
    }
  }
}

// Export consolidated API object
export const api = {
  cropCalendar: CropCalendarAPI,
  mandiData: MandiDataAPI,
  governmentSchemes: GovernmentSchemesAPI,
  debtCounseling: DebtCounselingAPI
};

// Crop Damage API Class
export class CropDamageAPI {
  /**
   * Submit a new crop damage report
   */
  static async submitCropDamageReport(report: CropDamageReport): Promise<CropDamageResponse> {
    return CropCalendarAPI.submitCropDamageReport(report);
  }

  /**
   * Get crop damage report by ID
   */
  static async getCropDamageReport(reportId: string): Promise<{ success: boolean; data?: CropDamageReport; message: string }> {
    return CropCalendarAPI.getCropDamageReport(reportId);
  }

  /**
   * Get list of crop damage reports
   */
  static async getCropDamageReports(
    filters?: CropDamageFilters,
    page: number = 1,
    pageSize: number = 10
  ): Promise<CropDamageListResponse> {
    return CropCalendarAPI.getCropDamageReports(filters, page, pageSize);
  }

  /**
   * Upload images for crop damage report
   */
  static async uploadCropDamageImages(
    reportId: string, 
    images: File[]
  ): Promise<{ success: boolean; data?: any; message: string }> {
    return CropCalendarAPI.uploadCropDamageImages(reportId, images);
  }

  /**
   * Track crop damage report
   */
  static async trackCropDamageReport(trackingNumber: string): Promise<{ success: boolean; data?: any; message: string }> {
    return CropCalendarAPI.trackCropDamageReport(trackingNumber);
  }
}
