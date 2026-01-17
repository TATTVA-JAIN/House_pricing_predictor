// prediction.ts
export interface FeatureContribution {
  feature: string;
  contribution: number;
  value: string | number;
}

export interface MarketComparison {
  avg_price: number;
  price_per_sqft: number;
}

export interface PredictionData {
  predicted_price: number;
  confidence?: number;
  feature_contributions?: FeatureContribution[];
  market_comparison?: MarketComparison;
}

export interface HouseFeatures {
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
