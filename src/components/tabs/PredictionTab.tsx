import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import PredictionForm from '../prediction/PredictionForm';
import PredictionResult from '../prediction/PredictionResult';
import ExplainableAI from '../prediction/ExplainableAI';
import { PredictionData } from '../../types/prediction';
import { apiService, PredictionRequest } from '../../services/api';

const PredictionTab: React.FC = () => {
  const [predictionResult, setPredictionResult] = useState<PredictionData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePredict = async (formData: PredictionRequest) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await apiService.predictPrice(formData);
      
      // Transform API response to match our frontend interface
      const result: PredictionData = {
        predictedPrice: response.predicted_price,
        confidence: response.confidence,
        featureContributions: response.feature_contributions || [
          { feature: 'Location', contribution: 60, value: formData.location },
          { feature: 'Square Feet', contribution: 25, value: `${formData.size} sq ft` },
          { feature: 'Bedrooms', contribution: 10, value: formData.bedrooms },
          { feature: 'Year Built', contribution: 5, value: formData.yearBuilt },
        ],
        marketComparison: response.market_comparison || {
          avgPrice: response.predicted_price * 0.9,
          pricePerSqft: Math.round(response.predicted_price / formData.size),
        }
      };
      
      setPredictionResult(result);
      toast.success('Price prediction completed successfully!');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get price prediction';
      setError(errorMessage);
      toast.error(errorMessage);
      console.error('Prediction error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs">!</span>
            </div>
            <div>
              <h4 className="text-red-800 font-medium">Prediction Error</h4>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        </motion.div>
      )}
      
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <PredictionForm onSubmit={handlePredict} isLoading={isLoading} />
          </motion.div>
        </div>

        <div className="xl:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <PredictionResult result={predictionResult} isLoading={isLoading} />
          </motion.div>

          {predictionResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <ExplainableAI contributions={predictionResult.featureContributions} />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictionTab;