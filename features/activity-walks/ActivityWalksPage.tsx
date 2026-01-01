import React from 'react';
import DailyRoutines from './DailyRoutines';
import WalkTracker from './WalkTracker';
import WalkHistory from './WalkHistory';

const ActivityWalksPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <DailyRoutines />
      <WalkTracker />
      <WalkHistory />
    </div>
  );
};

export default ActivityWalksPage;
