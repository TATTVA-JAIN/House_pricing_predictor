import React from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface FeatureContribution {
  feature: string;
  contribution: number;
  value: string | number;
}

interface ExplainableAIProps {
  contributions: FeatureContribution[];
}

const ExplainableAI: React.FC<ExplainableAIProps> = ({ contributions }) => {
  const maxContribution = Math.max(...contributions.map(c => c.contribution));

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-2 mb-6">
        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
          <Brain className="w-4 h-4 text-purple-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900">AI Explanation</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h4 className="text-lg font-medium text-gray-900">Feature Contributions</h4>
          {contributions.map((contrib, index) => (
            <motion.div
              key={contrib.feature}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="space-y-2"
            >
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">{contrib.feature}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">{contrib.value}</span>
                  <span className="text-sm font-semibold text-blue-600">{contrib.contribution}%</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(contrib.contribution / maxContribution) * 100}%` }}
                  transition={{ delay: index * 0.1 + 0.3, duration: 0.8 }}
                  className="bg-blue-600 h-2 rounded-full"
                />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-4">
          <h4 className="text-lg font-medium text-gray-900">Impact Distribution</h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={contributions}>
                <XAxis 
                  dataKey="feature" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  formatter={(value: any) => [`${value}%`, 'Contribution']}
                  labelStyle={{ color: '#374151' }}
                />
                <Bar dataKey="contribution" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200"
      >
        <div className="flex items-start space-x-3">
          <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h5 className="font-medium text-blue-900 mb-1">Key Insights</h5>
            <p className="text-sm text-blue-800">
              {contributions[0]?.feature} has the highest impact on your property's value at {contributions[0]?.contribution}%. 
              This suggests that {contributions[0]?.feature.toLowerCase()} is the most critical factor for pricing in your selected area.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ExplainableAI;