import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Slider from '../ui/Slider';
import { apiService, PredictionRequest } from '../../services/api';
import { toast } from 'react-hot-toast';

const WhatIfTab: React.FC = () => {
  const [sqft, setSqft] = useState(2000);
  const [bedrooms, setBedrooms] = useState(3);
  const [yearBuilt, setYearBuilt] = useState(2010);
  const [chartData, setChartData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [useApi, setUseApi] = useState(true);

  const calculatePrice = (sq: number, bed: number, year: number) => {
    // Fallback calculation
    const basePrice = 300000;
    const sqftPrice = sq * 150;
    const bedroomPrice = bed * 25000;
    const yearMultiplier = Math.max(0.5, (year - 1950) / 100);
    return basePrice + sqftPrice + bedroomPrice * yearMultiplier;
  };

  const fetchApiPredictions = async (sq: number, bed: number, year: number) => {
    const baseProperty: PredictionRequest = {
      location: 'Downtown',
      size: sq,
      bedrooms: bed,
      bathrooms: 2,
      yearBuilt: year,
      amenities: {
        parking: true,
        balcony: false,
        garden: true,
        pool: false,
      }
    };

    try {
      const variations = [];
      for (let i = -5; i <= 5; i++) {
        const testSqft = Math.max(800, sq + i * 200);
        variations.push({ size: testSqft });
      }

      const response = await apiService.getWhatIfAnalysis(baseProperty, variations);
      return response.map((item, index) => ({
        sqft: Math.max(800, sq + (index - 5) * 200),
        price: Math.round(item.prediction.predicted_price),
      }));
    } catch (error) {
      console.warn('API what-if analysis failed, using fallback calculation:', error);
      setUseApi(false);
      return null;
    }
  };

  useEffect(() => {
    const updateChartData = async () => {
      setIsLoading(true);
      
      let data;
      if (useApi) {
        data = await fetchApiPredictions(sqft, bedrooms, yearBuilt);
      }
      
      if (!data) {
        // Fallback to local calculation
        data = [];
        for (let i = -5; i <= 5; i++) {
          const testSqft = Math.max(800, sqft + i * 200);
          const price = calculatePrice(testSqft, bedrooms, yearBuilt);
          data.push({
            sqft: testSqft,
            price: Math.round(price),
          });
        }
      }
      
      setChartData(data);
      setIsLoading(false);
    };

    const debounceTimer = setTimeout(updateChartData, 500);
    return () => clearTimeout(debounceTimer);
  }, [sqft, bedrooms, yearBuilt, useApi]);

  const currentPrice = useApi && chartData.length > 0 
    ? chartData.find(item => item.sqft === sqft)?.price || calculatePrice(sqft, bedrooms, yearBuilt)
    : calculatePrice(sqft, bedrooms, yearBuilt);

  const handleApiToggle = () => {
    setUseApi(!useApi);
    if (!useApi) {
      toast.success('Switched to API predictions');
    } else {
      toast.info('Switched to local calculations');
    }
  };

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <h2 className="text-xl font-semibold text-gray-900 mb-6">What-if Analysis</h2>
        
        <div className="flex justify-between items-center mb-6">
          <div className="text-sm text-gray-600">
            {useApi ? 'Using API predictions' : 'Using local calculations'}
          </div>
          <button
            onClick={handleApiToggle}
            className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
          >
            Toggle Mode
          </button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Square Feet: {sqft.toLocaleString()}
              </label>
              <Slider
                value={sqft}
                onChange={setSqft}
                min={800}
                max={5000}
                step={100}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bedrooms: {bedrooms}
              </label>
              <Slider
                value={bedrooms}
                onChange={setBedrooms}
                min={1}
                max={6}
                step={1}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year Built: {yearBuilt}
              </label>
              <Slider
                value={yearBuilt}
                onChange={setYearBuilt}
                min={1950}
                max={2024}
                step={1}
              />
            </div>

            <motion.div
              key={currentPrice}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              className="bg-blue-50 rounded-lg p-4 border border-blue-200"
            >
              <div className="text-sm font-medium text-blue-700">Predicted Price</div>
              <div className="text-2xl font-bold text-blue-900">
                ${Math.round(currentPrice).toLocaleString()}
              </div>
            </motion.div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Price Sensitivity Analysis</h3>
            <div className="h-64 relative">
              {isLoading && (
                <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-gray-600">Updating predictions...</span>
                  </div>
                </div>
              )}
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="sqft" 
                    tickFormatter={(value) => `${value}ft²`}
                  />
                  <YAxis 
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                  />
                  <Tooltip 
                    formatter={(value: any) => [`$${value.toLocaleString()}`, 'Price']}
                    labelFormatter={(value) => `${value} sq ft`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#2563eb" 
                    strokeWidth={3}
                    dot={{ fill: '#2563eb', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default WhatIfTab;