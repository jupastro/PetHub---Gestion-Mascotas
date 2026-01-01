import React from 'react';
import RiskMap from './RiskMap';
import RiskAlerts from './RiskAlerts';

const RiskPreventionPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <RiskMap />
      <RiskAlerts />
    </div>
  );
};

export default RiskPreventionPage;
