import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowRight, Home, MapPin, Calendar, Bed, Bath } from 'lucide-react';
import { apiService, PredictionRequest } from '../../services/api';
import { toast } from 'react-hot-toast';

interface HouseData {
  location: string;
  size: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  parking: boolean;
  garden: boolean;
}

const ComparisonTab: React.FC = () => {
  const [houseA, setHouseA] = useState<HouseData>({
    location: 'Downtown',
    size: 2000,
    bedrooms: 3,
    bathrooms: 2,
    yearBuilt: 2010,
    parking: true,
    garden: false,
  });

  const [houseB, setHouseB] = useState<HouseData>({
    location: 'Suburbs',
    size: 2500,
    bedrooms: 4,
    bathrooms: 3,
    yearBuilt: 2015,
    parking: true,
    garden: true,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [predictions, setPredictions] = useState<{
    houseA: number | null;
    houseB: number | null;
  }>({ houseA: null, houseB: null });

  const transformToApiFormat = (house: HouseData): PredictionRequest => ({
    location: house.location,
    size: house.size,
    bedrooms: house.bedrooms,
    bathrooms: house.bathrooms,
    yearBuilt: house.yearBuilt,
    amenities: {
      parking: house.parking,
      balcony: false,
      garden: house.garden,
      pool: false,
    }
  });

  const handleCompare = async () => {
    setIsLoading(true);
    
    try {
      const [responseA, responseB] = await apiService.predictMultiple([
        transformToApiFormat(houseA),
        transformToApiFormat(houseB)
      ]);
      
      setPredictions({
        houseA: responseA.predicted_price,
        houseB: responseB.predicted_price,
      });
      
      toast.success('Comparison completed successfully!');
    } catch (error) {
      toast.error('Failed to compare properties');
      console.error('Comparison error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculatePrice = (house: HouseData) => {
    // Fallback calculation if API is not available
    let basePrice = 300000;
    basePrice += house.size * 150;
    basePrice += house.bedrooms * 25000;
    basePrice += house.bathrooms * 15000;
    basePrice += (house.yearBuilt - 1950) * 1000;
    if (house.parking) basePrice += 20000;
    if (house.garden) basePrice += 30000;
    if (house.location === 'Downtown') basePrice += 100000;
    return basePrice;
  };

  const priceA = predictions.houseA || calculatePrice(houseA);
  const priceB = predictions.houseB || calculatePrice(houseB);
  const priceDifference = priceB - priceA;
  const percentageDifference = ((priceDifference / priceA) * 100).toFixed(1);

  const comparisonData = [
    { name: 'House A', price: priceA, confidence: 0.87 },
    { name: 'House B', price: priceB, confidence: 0.82 },
  ];

  const HouseForm: React.FC<{
    house: HouseData;
    setHouse: (house: HouseData) => void;
    title: string;
  }> = ({ house, setHouse, title }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <select
            value={house.location}
            onChange={(e) => setHouse({ ...house, location: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="Downtown">Downtown</option>
            <option value="Suburbs">Suburbs</option>
            <option value="Waterfront">Waterfront</option>
            <option value="Rural">Rural</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Size: {house.size.toLocaleString()} sq ft
          </label>
          <input
            type="range"
            min="800"
            max="5000"
            step="100"
            value={house.size}
            onChange={(e) => setHouse({ ...house, size: parseInt(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bedrooms: {house.bedrooms}
            </label>
            <input
              type="range"
              min="1"
              max="6"
              value={house.bedrooms}
              onChange={(e) => setHouse({ ...house, bedrooms: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bathrooms: {house.bathrooms}
            </label>
            <input
              type="range"
              min="1"
              max="5"
              value={house.bathrooms}
              onChange={(e) => setHouse({ ...house, bathrooms: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Year Built</label>
          <input
            type="number"
            min="1950"
            max="2024"
            value={house.yearBuilt}
            onChange={(e) => setHouse({ ...house, yearBuilt: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={house.parking}
              onChange={(e) => setHouse({ ...house, parking: e.target.checked })}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Parking</span>
          </label>
          
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={house.garden}
              onChange={(e) => setHouse({ ...house, garden: e.target.checked })}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Garden</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <HouseForm house={houseA} setHouse={setHouseA} title="House A" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <HouseForm house={houseB} setHouse={setHouseB} title="House B" />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="flex justify-center"
      >
        <motion.button
          onClick={handleCompare}
          disabled={isLoading}
          className={`px-8 py-3 rounded-lg font-medium transition-all ${
            isLoading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
          } text-white`}
          whileHover={!isLoading ? { scale: 1.02 } : {}}
          whileTap={!isLoading ? { scale: 0.98 } : {}}
        >
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Comparing...</span>
            </div>
          ) : (
            'Compare Properties'
          )}
        </motion.button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Comparison Results</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <div className="text-sm font-medium text-gray-500">House A Price</div>
                <div className="text-2xl font-bold text-gray-900">
                  ${priceA.toLocaleString()}
                </div>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-400" />
              <div>
                <div className="text-sm font-medium text-gray-500">House B Price</div>
                <div className="text-2xl font-bold text-gray-900">
                  ${priceB.toLocaleString()}
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-lg ${priceDifference >= 0 ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
              <div className="text-sm font-medium text-gray-700">Price Difference</div>
              <div className={`text-xl font-bold ${priceDifference >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                ${Math.abs(priceDifference).toLocaleString()} ({percentageDifference}%)
              </div>
              <div className="text-sm text-gray-600">
                House B is {priceDifference >= 0 ? 'more expensive' : 'less expensive'}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Price Comparison Chart</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`} />
                  <Tooltip 
                    formatter={(value: any) => [`$${value.toLocaleString()}`, 'Predicted Price']}
                  />
                  <Bar dataKey="price" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ComparisonTab;