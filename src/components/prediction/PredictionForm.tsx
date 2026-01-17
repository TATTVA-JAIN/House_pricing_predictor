import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, MapPin, Calendar, Bed, Bath, Car, TreePine, Waves } from 'lucide-react';
import { PredictionRequest } from '../../services/api';

interface PredictionFormProps {
  onSubmit: (data: PredictionRequest) => void;
  isLoading: boolean;
}

const PredictionForm: React.FC<PredictionFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<PredictionRequest>({
    location: 'Downtown', // will be normalized in api.ts
    size: 2000,
    bedrooms: 3,
    bathrooms: 2,
    yearBuilt: 2010,
    amenities: {
      parking: true,
      balcony: false,
      garden: true,
      pool: false,
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData); // pass directly to parent
  };

  const handleAmenityChange = (amenity: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      amenities: {
        ...prev.amenities,
        [amenity]: checked,
      },
    }));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-2 mb-6">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <Home className="w-4 h-4 text-blue-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Property Details</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Location */}
        <div>
          <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
            <MapPin className="w-4 h-4" />
            <span>Location</span>
          </label>
          <select
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          >
            <option value="Downtown">Downtown</option>
            <option value="Suburbs">Suburbs</option>
            <option value="Waterfront">Waterfront</option>
            <option value="Historic District">Historic District</option>
            <option value="Business District">Business District</option>
            <option value="Residential Area">Residential Area</option>
            <option value="University">University</option>
            <option value="Shopping District">Shopping District</option>
          </select>
        </div>

        {/* Size */}
        <div>
          <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
            <Home className="w-4 h-4" />
            <span>Size: {formData.size.toLocaleString()} sq ft</span>
          </label>
          <input
            type="range"
            min="800"
            max="5000"
            step="100"
            value={formData.size}
            onChange={(e) => setFormData({ ...formData, size: parseInt(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>800 sq ft</span>
            <span>5,000 sq ft</span>
          </div>
        </div>

        {/* Bedrooms / Bathrooms */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
              <Bed className="w-4 h-4" />
              <span>Bedrooms: {formData.bedrooms}</span>
            </label>
            <input
              type="range"
              min="1"
              max="6"
              value={formData.bedrooms}
              onChange={(e) => setFormData({ ...formData, bedrooms: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
              <Bath className="w-4 h-4" />
              <span>Bathrooms: {formData.bathrooms}</span>
            </label>
            <input
              type="range"
              min="1"
              max="5"
              value={formData.bathrooms}
              onChange={(e) => setFormData({ ...formData, bathrooms: parseInt(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
          </div>
        </div>

        {/* Year Built */}
        <div>
          <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
            <Calendar className="w-4 h-4" />
            <span>Year Built</span>
          </label>
          <input
            type="number"
            min="1950"
            max="2024"
            value={formData.yearBuilt}
            onChange={(e) => setFormData({ ...formData, yearBuilt: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Amenities */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-3 block">Amenities</label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { key: 'parking', label: 'Parking', icon: Car },
              { key: 'balcony', label: 'Balcony', icon: Home },
              { key: 'garden', label: 'Garden', icon: TreePine },
              { key: 'pool', label: 'Pool', icon: Waves },
            ].map(({ key, label, icon: Icon }) => (
              <motion.label
                key={key}
                className={`flex items-center space-x-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  formData.amenities[key as keyof typeof formData.amenities]
                    ? 'border-blue-200 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <input
                  type="checkbox"
                  checked={formData.amenities[key as keyof typeof formData.amenities]}
                  onChange={(e) => handleAmenityChange(key, e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <Icon className="w-4 h-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">{label}</span>
              </motion.label>
            ))}
          </div>
        </div>

        {/* Submit */}
        <motion.button
          type="submit"
          disabled={isLoading}
          className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
            isLoading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
          } text-white`}
          whileHover={!isLoading ? { scale: 1.02 } : {}}
          whileTap={!isLoading ? { scale: 0.98 } : {}}
        >
          {isLoading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Predicting...</span>
            </div>
          ) : (
            'Predict House Price'
          )}
        </motion.button>
      </form>
    </div>
  );
};

export default PredictionForm;
