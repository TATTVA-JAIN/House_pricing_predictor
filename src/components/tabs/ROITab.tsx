import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign, Calendar, Percent } from 'lucide-react';

const ROITab: React.FC = () => {
  const [purchasePrice] = useState(500000);
  const [resaleYears, setResaleYears] = useState(10);
  const [rentalYield, setRentalYield] = useState(4.5);
  const [appreciationRate] = useState(3.2);
  const [projectionData, setProjectionData] = useState<any[]>([]);

  useEffect(() => {
    const data = [];
    let currentValue = purchasePrice;
    let totalRental = 0;
    
    for (let year = 0; year <= resaleYears; year++) {
      if (year > 0) {
        currentValue *= (1 + appreciationRate / 100);
        totalRental += purchasePrice * (rentalYield / 100);
      }
      
      data.push({
        year,
        propertyValue: Math.round(currentValue),
        totalRentalIncome: Math.round(totalRental),
        totalReturn: Math.round(currentValue + totalRental - purchasePrice),
      });
    }
    
    setProjectionData(data);
  }, [purchasePrice, resaleYears, rentalYield, appreciationRate]);

  const finalProjection = projectionData[projectionData.length - 1];
  const totalROI = finalProjection 
    ? ((finalProjection.totalReturn / purchasePrice) * 100).toFixed(1)
    : '0';

  const annualizedROI = finalProjection && resaleYears > 0
    ? (Math.pow(1 + parseFloat(totalROI) / 100, 1 / resaleYears) - 1) * 100
    : 0;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Investment Parameters</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Price
              </label>
              <div className="flex items-center px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                <DollarSign className="w-5 h-5 text-gray-400 mr-2" />
                <span className="text-lg font-medium text-gray-900">
                  {purchasePrice.toLocaleString()}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resale Timeline: {resaleYears} years
              </label>
              <input
                type="range"
                min="1"
                max="30"
                value={resaleYears}
                onChange={(e) => setResaleYears(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1 year</span>
                <span>30 years</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Rental Yield: {rentalYield}%
              </label>
              <input
                type="range"
                min="1"
                max="15"
                step="0.1"
                value={rentalYield}
                onChange={(e) => setRentalYield(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1%</span>
                <span>15%</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Appreciation Rate
              </label>
              <div className="flex items-center px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg">
                <Percent className="w-5 h-5 text-gray-400 mr-2" />
                <span className="text-lg font-medium text-gray-900">
                  {appreciationRate}%
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-medium text-gray-900 mb-4">Projected Returns Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={projectionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="year" 
                  tickFormatter={(value) => `Year ${value}`}
                />
                <YAxis 
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip 
                  formatter={(value: any, name: string) => {
                    const labels = {
                      propertyValue: 'Property Value',
                      totalRentalIncome: 'Total Rental Income',
                      totalReturn: 'Total Return'
                    };
                    return [`$${value.toLocaleString()}`, labels[name as keyof typeof labels]];
                  }}
                  labelFormatter={(value) => `Year ${value}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="propertyValue" 
                  stroke="#2563eb" 
                  strokeWidth={2}
                  name="propertyValue"
                />
                <Line 
                  type="monotone" 
                  dataKey="totalRentalIncome" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  name="totalRentalIncome"
                />
                <Line 
                  type="monotone" 
                  dataKey="totalReturn" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  name="totalReturn"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6"
      >
        {finalProjection && (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-gray-500">Final Property Value</div>
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                ${finalProjection.propertyValue.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                After {resaleYears} years
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-gray-500">Total Rental Income</div>
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                ${finalProjection.totalRentalIncome.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Over {resaleYears} years
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-gray-500">Total ROI</div>
                <Percent className="w-5 h-5 text-yellow-600" />
              </div>
              <div className="text-2xl font-bold text-yellow-600">
                {totalROI}%
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Total return
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-gray-500">Annualized ROI</div>
                <Calendar className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-purple-600">
                {annualizedROI.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600 mt-1">
                Per year
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default ROITab;