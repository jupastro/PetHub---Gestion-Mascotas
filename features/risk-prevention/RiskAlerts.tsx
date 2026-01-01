import React, { useContext, useMemo } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import { MOCK_RISK_ZONES } from '../../constants';
import { HealthRecord } from '../../types';

const RiskAlerts: React.FC = () => {
  const context = useContext(PetContext);
  const { selectedPet, healthRecords, walkEntries } = context!;

  const petId = selectedPet?.id;

  const petHealthRecords = useMemo(
    () => petId ? healthRecords.filter((record) => record.petId === petId) : [],
    [healthRecords, petId]
  );

  const petWalkEntries = useMemo(
    () => petId ? walkEntries.filter((walk) => walk.petId === petId) : [],
    [walkEntries, petId]
  );

  const generateAlerts = (): { type: 'info' | 'warning', message: string, recommendations?: string[] }[] => {
    if (!selectedPet) return [];
    
    const alerts: { type: 'info' | 'warning', message: string, recommendations?: string[] }[] = [];
    const today = new Date();

    // 1. Desparasitación y Vacunas
    const lastDeworming = petHealthRecords
      .filter(r => r.type === 'Deworming' && r.details)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      [0];
    if (lastDeworming && lastDeworming.details && (lastDeworming.details as any).nextDueDate) {
      const nextDewormingDate = new Date((lastDeworming.details as any).nextDueDate);
      if (nextDewormingDate < today) {
        alerts.push({
          type: 'warning',
          message: `La desparasitación interna o externa está vencida desde el ${nextDewormingDate.toLocaleDateString()}.`,
          recommendations: ['Contacta a tu veterinario para programar la próxima dosis.']
        });
      } else if (nextDewormingDate.getTime() - today.getTime() < 7 * 24 * 60 * 60 * 1000) { // Within 7 days
        alerts.push({
          type: 'info',
          message: `Recordatorio: La próxima desparasitación es el ${nextDewormingDate.toLocaleDateString()}.`,
          recommendations: ['Asegúrate de tener el antiparasitario listo.']
        });
      }
    } else {
      alerts.push({
        type: 'warning',
        message: 'No hay registros de desparasitación. Es crucial para la salud de tu mascota.',
        recommendations: ['Consulta a tu veterinario sobre un plan de desparasitación regular.']
      });
    }

    const lastVaccine = petHealthRecords
      .filter(r => r.type === 'Vaccine' && r.details)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      [0];
    if (lastVaccine && lastVaccine.details && (lastVaccine.details as any).nextDueDate) {
      const nextVaccineDate = new Date((lastVaccine.details as any).nextDueDate);
      if (nextVaccineDate < today) {
        alerts.push({
          type: 'warning',
          message: `La vacuna ${(lastVaccine.details as any).name || 'pendiente'} está vencida desde el ${nextVaccineDate.toLocaleDateString()}.`,
          recommendations: ['Contacta a tu veterinario para programar una revacunación.']
        });
      } else if (nextVaccineDate.getTime() - today.getTime() < 30 * 24 * 60 * 60 * 1000) { // Within 30 days
        alerts.push({
          type: 'info',
          message: `Recordatorio: La próxima vacuna (${(lastVaccine.details as any).name || 'general'}) es el ${nextVaccineDate.toLocaleDateString()}.`,
          recommendations: ['Programa una cita con tu veterinario con antelación.']
        });
      }
    } else {
      alerts.push({
        type: 'warning',
        message: 'No hay registros completos de vacunas. Tu mascota podría estar desprotegida.',
        recommendations: ['Consulta a tu veterinario sobre el calendario de vacunación recomendado.']
      });
    }

    // 2. Riesgos Geolocalizados
    const recentWalks = petWalkEntries.filter(walk => {
      const walkDate = new Date(walk.date);
      return today.getTime() - walkDate.getTime() < 7 * 24 * 60 * 60 * 1000; // Last 7 days
    });

    const walkedInRiskZones: { [key: string]: boolean } = {};
    recentWalks.forEach(walk => {
      walk.route.forEach(point => {
        MOCK_RISK_ZONES.forEach(zone => {
          const distance = Math.sqrt(
            Math.pow(point.latitude - zone.center.latitude, 2) +
            Math.pow(point.longitude - zone.center.longitude, 2)
          );
          const distanceInKm = distance * 111.32;
          if (distanceInKm < zone.radiusKm) {
            walkedInRiskZones[zone.id] = true;
          }
        });
      });
    });

    Object.keys(walkedInRiskZones).forEach(zoneId => {
      const zone = MOCK_RISK_ZONES.find(z => z.id === zoneId);
      if (zone) {
        alerts.push({
          type: 'warning',
          message: `Tu mascota ha estado en la zona de riesgo "${zone.name}" (${zone.riskType}) recientemente.`,
          recommendations: zone.recommendations || ['Revisa a tu mascota cuidadosamente.', 'Considera refuerzos antiparasitarios.']
        });
      }
    });

    // 3. Condición Corporal
    if (selectedPet.bodyCondition === 'Bajo peso' || selectedPet.bodyCondition === 'Sobrepeso' || selectedPet.bodyCondition === 'Obeso') {
      alerts.push({
        type: 'warning',
        message: `La condición corporal de tu mascota es "${selectedPet.bodyCondition}".`,
        recommendations: ['Consulta a tu veterinario para ajustar su dieta y nivel de actividad.', 'Revisa los registros de nutrición y peso.']
      });
    }

    return alerts;
  };

  const alerts = useMemo(generateAlerts, [selectedPet, petHealthRecords, petWalkEntries]);

  if (!selectedPet) {
    return (
      <div className="text-center p-6 text-gray-600">
        <h2 className="text-2xl font-semibold mb-4">No hay mascota seleccionada</h2>
        <p>Por favor, selecciona una mascota para ver las alertas de riesgo.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Alertas y Prevención para {selectedPet.name}</h2>

      <Card title="Recomendaciones y Alertas Proactivas">
        {alerts.length === 0 ? (
          <p className="text-green-600 text-center">¡Todo en orden! No hay alertas de riesgo importantes en este momento.</p>
        ) : (
          <ul className="space-y-4">
            {alerts.map((alert, index) => (
              <li key={index} className={`p-4 rounded-md border-l-4 ${alert.type === 'warning' ? 'bg-red-50 border-red-500' : 'bg-blue-50 border-blue-500'}`}>
                <h4 className={`text-lg font-semibold ${alert.type === 'warning' ? 'text-red-800' : 'text-blue-800'} mb-1`}>
                  {alert.type === 'warning' ? '¡Atención!' : 'Información'}
                </h4>
                <p className={`${alert.type === 'warning' ? 'text-red-700' : 'text-blue-700'} mb-2`}>{alert.message}</p>
                {alert.recommendations && alert.recommendations.length > 0 && (
                  <div>
                    <p className="font-medium text-gray-700">Sugerencias:</p>
                    <ul className="list-disc list-inside text-sm text-gray-600">
                      {alert.recommendations.map((rec, recIdx) => (
                        <li key={recIdx}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};

export default RiskAlerts;