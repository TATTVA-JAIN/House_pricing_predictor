import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import ApiStatus from './components/common/ApiStatus';
import PredictionTab from './components/tabs/PredictionTab';
import WhatIfTab from './components/tabs/WhatIfTab';
import ComparisonTab from './components/tabs/ComparisonTab';
import ROITab from './components/tabs/ROITab';

export type TabType = 'prediction' | 'whatif' | 'comparison' | 'roi';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('prediction');

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'prediction':
        return <PredictionTab />;
      case 'whatif':
        return <WhatIfTab />;
      case 'comparison':
        return <ComparisonTab />;
      case 'roi':
        return <ROITab />;
      default:
        return <PredictionTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <ApiStatus />
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              House Price Prediction Dashboard
            </h1>
            <p className="text-gray-600">
              Predict property values with advanced AI modeling and market analysis
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderActiveTab()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default App;