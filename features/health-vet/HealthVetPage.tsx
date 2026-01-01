import React from 'react';
import HealthRecords from './HealthRecords';
import AppointmentScheduler from './AppointmentScheduler';

const HealthVetPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <HealthRecords />
      <AppointmentScheduler />
    </div>
  );
};

export default HealthVetPage;
