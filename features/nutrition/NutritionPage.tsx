import React from 'react';
import NutritionTracker from './NutritionTracker';
import WeightTracker from './WeightTracker';

const NutritionPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <NutritionTracker />
      <WeightTracker />
    </div>
  );
};

export default NutritionPage;
