
import React, { useContext, useMemo, useState } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import { NavLink } from 'react-router-dom';
import { generateReportData, ReportSummary } from '../../utils/reportGenerator';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard: React.FC = () => {
  const petContext = useContext(PetContext);
  const { selectedPet, healthRecords, nutritionLogs, walkEntries } = petContext!;

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportData, setReportData] = useState<ReportSummary | null>(null);

  const petId = selectedPet?.id;

  const petHealthRecords = useMemo(() => 
    petId ? healthRecords.filter(r => r.petId === petId) : [], 
    [healthRecords, petId]
  );
  
  const petNutritionLogs = useMemo(() => 
    petId ? nutritionLogs.filter(l => l.petId === petId) : [], 
    [nutritionLogs, petId]
  );
  
  const petWalkEntries = useMemo(() => 
    petId ? walkEntries.filter(w => w.petId === petId) : [], 
    [walkEntries, petId]
  );

  const handleGenerateReport = () => {
    if (!selectedPet) return;
    const data = generateReportData(selectedPet, petHealthRecords, petNutritionLogs, petWalkEntries);
    setReportData(data);
    setIsReportModalOpen(true);
  };

  const overdueVaccines = petHealthRecords
    .filter(r => r.type === 'Vaccine' && r.details && (r.details as any).nextDueDate && new Date((r.details as any).nextDueDate) < new Date())
    .length;

  const today = new Date().toISOString().split('T')[0];
  const todayNutritionLogs = petNutritionLogs.filter(log => log.date === today);
  const totalCaloriesToday = todayNutritionLogs.reduce((sum, log) => sum + (log.totalCalories || 0), 0);

  // Datos para gráfico de peso en informe
  const weightChartData = useMemo(() => {
    const historical = petHealthRecords
      .filter(r => r.type === 'Appointment' && (r.details as any)?.weightAtVisit)
      .map(r => ({ date: r.date, weight: (r.details as any).weightAtVisit }));
    historical.push({ date: 'Hoy', weight: selectedPet?.weight || 0 });
    return historical;
  }, [petHealthRecords, selectedPet]);

  if (!selectedPet) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="w-32 h-32 bg-violet-100 rounded-full flex items-center justify-center text-6xl mb-6 animate-bounce">🐕</div>
        <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">¡Bienvenido a PetCare Hub!</h2>
        <p className="text-slate-500 mb-8 max-w-sm">La salud de tu mejor amigo empieza aquí. Añade tu primera mascota para comenzar el seguimiento.</p>
        <NavLink to="/pet-profile"><Button variant="primary" size="lg">Comenzar Perfil</Button></NavLink>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">Dashboard</h2>
          <p className="text-slate-500 font-medium">Estado general de <span className="text-violet-600 font-bold">{selectedPet.name}</span> hoy.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleGenerateReport} variant="secondary" size="sm">📊 Generar Informe Evolución</Button>
          <NavLink to="/ai-assistant"><Button variant="primary" size="sm">✨ Consultar IA</Button></NavLink>
        </div>
      </header>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 overflow-hidden !p-0 border-none shadow-xl shadow-slate-200">
           <div className="h-32 bg-gradient-to-r from-violet-600 to-indigo-700 relative">
              <div className="absolute -bottom-12 left-6">
                <img src={selectedPet.profileImageUrl || 'https://picsum.photos/100/100'} alt={selectedPet.name} className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-lg shadow-violet-200" />
              </div>
           </div>
           <div className="p-8 pt-16">
              <h3 className="text-2xl font-black text-slate-800">{selectedPet.name}</h3>
              <p className="text-slate-500 font-bold text-sm mb-4">{selectedPet.breed}</p>
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Edad</p>
                  <p className="font-black text-slate-700">{selectedPet.age} años</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Peso Actual</p>
                  <p className="font-black text-slate-700">{selectedPet.weight} kg</p>
                </div>
              </div>
           </div>
        </Card>

        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="Salud y Veterinario" icon="🩺" subtitle="Alertas de vacunación">
            <div className={`p-4 rounded-2xl flex items-center justify-between mb-4 ${overdueVaccines > 0 ? 'bg-rose-50 border border-rose-100' : 'bg-emerald-50 border border-emerald-100'}`}>
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400">Estado de Vacunas</p>
                <p className={`text-lg font-black ${overdueVaccines > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{overdueVaccines > 0 ? `${overdueVaccines} Pendientes` : 'Al día'}</p>
              </div>
              <span className="text-2xl">{overdueVaccines > 0 ? '⚠️' : '✅'}</span>
            </div>
            <NavLink to="/health-vet" className="w-full"><Button variant="outline" size="sm" className="w-full">Gestionar Salud</Button></NavLink>
          </Card>

          <Card title="Nutrición" icon="🍱" subtitle="Kcal consumidas hoy">
            <div className="text-center space-y-4">
              <p className="text-3xl font-black text-slate-800">{totalCaloriesToday.toFixed(0)} <span className="text-sm text-slate-500 font-bold">kcal</span></p>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                 <div className="bg-violet-600 h-full" style={{ width: '65%' }}></div>
              </div>
              <NavLink to="/nutrition" className="block"><Button variant="outline" size="sm" className="w-full">Ver Diario Alimenticio</Button></NavLink>
            </div>
          </Card>
        </div>
      </div>

      {/* Detailed Evolution Report Modal */}
      <Modal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} title={`Informe de Evolución: ${selectedPet.name}`}>
        {reportData && (
          <div className="space-y-8 max-h-[75vh] overflow-y-auto pr-2 custom-scrollbar p-2" id="report-content">
            {/* Header Report */}
            <div className="border-b pb-6 flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-black text-slate-900">INFORME DE SALUD Y EVOLUCIÓN</h1>
                <p className="text-slate-500 text-sm font-bold">Generado el {new Date().toLocaleDateString()}</p>
              </div>
              <div className="text-right">
                <p className="font-black text-violet-600">{selectedPet.name}</p>
                <p className="text-xs text-slate-400">{selectedPet.breed}</p>
              </div>
            </div>

            {/* Analysis Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Tendencia de Peso</h4>
                <div className="flex items-center gap-4">
                  <div className={`text-3xl ${reportData.weightTrend.status === 'Aumento' ? 'text-amber-600' : reportData.weightTrend.status === 'Descenso' ? 'text-blue-600' : 'text-emerald-600'}`}>
                    {reportData.weightTrend.status === 'Aumento' ? '📈' : reportData.weightTrend.status === 'Descenso' ? '📉' : '↔️'}
                  </div>
                  <div>
                    <p className="font-black text-slate-800">{reportData.weightTrend.status}</p>
                    <p className="text-sm text-slate-500">Cambio: {reportData.weightTrend.change.toFixed(1)}kg ({reportData.weightTrend.percentage})</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Estado Preventivo</h4>
                <div className="flex items-center gap-4">
                  <div className="text-3xl">{reportData.healthSummary.pendingVaccines > 0 ? '⚠️' : '🛡️'}</div>
                  <div>
                    <p className="font-black text-slate-800">{reportData.healthSummary.pendingVaccines} Vacunas Pendientes</p>
                    <p className="text-sm text-slate-500">Última visita: {reportData.healthSummary.lastVisit}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Weight Graph */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200">
               <h4 className="text-sm font-black text-slate-800 mb-6">Histórico de Peso (Evolución)</h4>
               <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" hide />
                    <YAxis domain={['dataMin - 2', 'dataMax + 2']} />
                    <Tooltip />
                    <Line type="monotone" dataKey="weight" stroke="#7c3aed" strokeWidth={4} dot={{ r: 6, fill: '#7c3aed' }} />
                  </LineChart>
                </ResponsiveContainer>
               </div>
            </div>

            {/* Clinical Table */}
            <div>
              <h4 className="text-sm font-black text-slate-800 mb-4">Histórico Clínico Detallado</h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Fecha</th>
                      <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Tipo</th>
                      <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Descripción</th>
                      <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Notas / Diagnóstico</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {petHealthRecords.slice(0, 10).map((record) => (
                      <tr key={record.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-slate-600">{record.date}</td>
                        <td className="px-6 py-4 whitespace-nowrap"><span className="px-2 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black uppercase">{record.type}</span></td>
                        <td className="px-6 py-4 text-xs font-bold text-slate-800">{record.description}</td>
                        <td className="px-6 py-4 text-xs text-slate-500">{(record.details as any)?.diagnosis || (record.details as any)?.treatment || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Lifestyle Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
                 <h4 className="text-xs font-black text-indigo-700 uppercase mb-2">Actividad Semanal</h4>
                 <p className="text-2xl font-black text-indigo-900">{reportData.activitySummary.totalKmLastWeek} <span className="text-sm">km totales</span></p>
                 <p className="text-xs text-indigo-600 mt-1">Promedio: {reportData.activitySummary.avgMinutesPerWalk} min/paseo</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
                 <h4 className="text-xs font-black text-amber-700 uppercase mb-2">Consumo Calórico</h4>
                 <p className="text-2xl font-black text-amber-900">{reportData.nutritionSummary.avgDailyCalories} <span className="text-sm">kcal/día</span></p>
                 <p className="text-xs text-amber-600 mt-1">Análisis basado en últimos 10 registros</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8 no-print pt-6 border-t">
               <Button onClick={() => window.print()} variant="primary">🖨️ Descargar Informe PDF</Button>
               <Button onClick={() => setIsReportModalOpen(false)} variant="secondary">Cerrar</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Dashboard;
