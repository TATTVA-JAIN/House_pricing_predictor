import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Shield, DollarSign } from 'lucide-react';
import { PredictionData } from '../../types/prediction';

interface PredictionResultProps {
  result: PredictionData | null;
  isLoading: boolean;
}

const PredictionResult: React.FC<PredictionResultProps > = ({ result, isLoading }) => {
  const [animatedPrice, setAnimatedPrice] = useState(0);
  const [animatedConfidence, setAnimatedConfidence] = useState(0);

  useEffect(() => {
    if (result) {
      // Animate price count-up
      const duration = 2000;
      const steps = 60;
      const increment = result.predictedPrice / steps;
      const confIncrement = result.confidence / steps;
      
      let currentStep = 0;
      const interval = setInterval(() => {
        currentStep++;
        setAnimatedPrice(Math.min(increment * currentStep, result.predictedPrice));
        setAnimatedConfidence(Math.min(confIncrement * currentStep, result.confidence));
        
        if (currentStep >= steps) {
          clearInterval(interval);
        }
      }, duration / steps);
      
      return () => clearInterval(interval);
    }
  }, [result]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-12 bg-gray-200 rounded w-2/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-4/5"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Predict</h3>
          <p className="text-gray-600">Enter property details to get your price prediction</p>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Price Prediction</h2>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            animatedConfidence >= 0.8 
              ? 'bg-green-100 text-green-800' 
              : animatedConfidence >= 0.6 
              ? 'bg-yellow-100 text-yellow-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            <Shield className="w-4 h-4 inline mr-1" />
            {Math.round(animatedConfidence * 100)}% Confidence
          </div>
        </div>

        <div className="text-center">
          <motion.div 
            className="text-4xl font-bold text-blue-600 mb-2"
            initial={{ scale: 1.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            ${Math.round(animatedPrice).toLocaleString()}
          </motion.div>
          <p className="text-gray-600">Estimated Market Value</p>
        </div>

        {result.marketComparison && (
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
            <div className="text-center">
              <div className="text-sm text-gray-500 mb-1">Area Average</div>
              <div className="text-lg font-semibold text-gray-900">
                ${result.marketComparison.avgPrice.toLocaleString()}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-500 mb-1">Price per Sq Ft</div>
              <div className="text-lg font-semibold text-gray-900">
                ${result.marketComparison.pricePerSqft}
              </div>
            </div>
          </div>
        )}

        <motion.div 
          className="flex items-center justify-center space-x-2 text-green-600 bg-green-50 p-3 rounded-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <TrendingUp className="w-5 h-5" />
          <span className="font-medium">
            {animatedPrice > (result.marketComparison?.avgPrice || 0) ? 'Above' : 'Below'} market average
          </span>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PredictionResult;