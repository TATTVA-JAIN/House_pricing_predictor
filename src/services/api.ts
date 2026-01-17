// api.ts
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://68d13d64e69f.ngrok-free.app').replace(/\/$/, '');

export interface PredictionRequest {
  location: string;
  size: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  amenities: {
    parking: boolean;
    balcony: boolean;
    garden: boolean;
    pool: boolean;
  };
}

export interface PredictionResponse {
  predicted_price: number;
  confidence?: number;
  feature_contributions?: Array<{
    feature: string;
    contribution: number;
    value: string | number;
  }>;
  market_comparison?: {
    avg_price: number;
    price_per_sqft: number;
  };
}

class ApiService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.detail ||
          errorData.message ||
          `HTTP error! status: ${response.status}`
      );
    }

    return response.json();
  }

  async predictPrice(data: PredictionRequest): Promise<PredictionResponse> {
    // 🔹 Map frontend fields → backend fields
    const payload = {
      total_bathrooms: data.bathrooms,
      bedroom_abvgr: data.bedrooms,
      living_area: data.size,
      year_built: data.yearBuilt,
      fireplace: 0, // or make this dynamic if needed
      garage: data.amenities.parking ? 1 : 0,
      pool: data.amenities.pool ? 1 : 0,
      terrace: data.amenities.balcony ? 1 : 0,
      garden: data.amenities.garden ? 1 : 0,
      amenities_count:
        Number(data.amenities.parking) +
        Number(data.amenities.balcony) +
        Number(data.amenities.garden) +
        Number(data.amenities.pool),
      neighborhood: data.location.toLowerCase().replace(/\s+/g, '_'),
    };

    return this.makeRequest<PredictionResponse>('/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getHealthCheck(): Promise<{ status: string }> {
    return this.makeRequest<{ status: string }>('/health');
  }

  async predictMultiple(
    properties: PredictionRequest[]
  ): Promise<PredictionResponse[]> {
    // Map frontend fields -> backend fields for each property
    const convertedProperties = properties.map(data => ({
      total_bathrooms: data.bathrooms,
      bedroom_abvgr: data.bedrooms,
      living_area: data.size,
      year_built: data.yearBuilt,
      fireplace: 0,
      garage: data.amenities.parking ? 1 : 0,
      pool: data.amenities.pool ? 1 : 0,
      terrace: data.amenities.balcony ? 1 : 0,
      garden: data.amenities.garden ? 1 : 0,
      amenities_count:
        Number(data.amenities.parking) +
        Number(data.amenities.balcony) +
        Number(data.amenities.garden) +
        Number(data.amenities.pool),
      neighborhood: data.location.toLowerCase().replace(/\s+/g, '_'),
    }));

    const results = await this.makeRequest<any[]>('/predict/batch', {
      method: 'POST',
      body: JSON.stringify({ properties: convertedProperties }),
    });

    return results.map(result => ({
      predicted_price: result.predicted_price,
      confidence: result.confidence,
      feature_contributions: result.feature_contributions,
      market_comparison: result.market_comparison,
    }));
  }

  async getWhatIfAnalysis(
    baseProperty: PredictionRequest,
    variations: Partial<PredictionRequest>[]
  ): Promise<
    Array<{ variation: Partial<PredictionRequest>; prediction: PredictionResponse }>
  > {
    // 🔹 Map frontend fields → backend fields for base property
    const convertedBase = {
      total_bathrooms: baseProperty.bathrooms,
      bedroom_abvgr: baseProperty.bedrooms,
      living_area: baseProperty.size,
      year_built: baseProperty.yearBuilt,
      fireplace: 0,
      garage: baseProperty.amenities.parking ? 1 : 0,
      pool: baseProperty.amenities.pool ? 1 : 0,
      terrace: baseProperty.amenities.balcony ? 1 : 0,
      garden: baseProperty.amenities.garden ? 1 : 0,
      amenities_count:
        Number(baseProperty.amenities.parking) +
        Number(baseProperty.amenities.balcony) +
        Number(baseProperty.amenities.garden) +
        Number(baseProperty.amenities.pool),
      neighborhood: baseProperty.location.toLowerCase().replace(/\s+/g, '_'),
    };

    // 🔹 Convert variations - only convert fields that are present
    const convertedVariations = variations.map(variation => {
      const converted: any = {};
      if (variation.bathrooms !== undefined) converted.total_bathrooms = variation.bathrooms;
      if (variation.bedrooms !== undefined) converted.bedroom_abvgr = variation.bedrooms;
      if (variation.size !== undefined) converted.living_area = variation.size;
      if (variation.yearBuilt !== undefined) converted.year_built = variation.yearBuilt;
      if (variation.location !== undefined) converted.neighborhood = variation.location.toLowerCase().replace(/\s+/g, '_');
      if (variation.amenities) {
        converted.garage = variation.amenities.parking ? 1 : 0;
        converted.pool = variation.amenities.pool ? 1 : 0;
        converted.terrace = variation.amenities.balcony ? 1 : 0;
        converted.garden = variation.amenities.garden ? 1 : 0;
      }
      return converted;
    });

    return this.makeRequest('/predict/what-if', {
      method: 'POST',
      body: JSON.stringify({
        base_property: convertedBase,
        variations: convertedVariations,
      }),
    });
  }
}

export const apiService = new ApiService();
