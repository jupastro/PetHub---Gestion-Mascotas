
import React, { useContext, useState, useMemo } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import HealthRecordForm from './HealthRecordForm';
import { HealthRecord, Vaccine, Deworming, Pathology, Allergy, Appointment } from '../../types';

const HealthRecords: React.FC = () => {
  const petContext = useContext(PetContext);
  const { selectedPet, healthRecords, addHealthRecord, updateHealthRecord, deleteHealthRecord } = petContext!;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<HealthRecord | undefined>(undefined);

  if (!selectedPet) return null;

  const petHealthRecords = useMemo(
    () => healthRecords.filter((record) => record.petId === selectedPet.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [healthRecords, selectedPet.id]
  );

  const openAddRecordModal = () => {
    setEditingRecord(undefined);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (record: HealthRecord) => {
    if (editingRecord) {
      updateHealthRecord(record);
    } else {
      addHealthRecord(record);
    }
    setIsModalOpen(false);
  };

  const renderRecordDetails = (record: HealthRecord) => {
    if (!record.details) return null;
    switch (record.type) {
      case 'Appointment':
        const appt = record.details as Appointment;
        return (
          <div className="mt-4 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
            {appt.diagnosis && (
              <div>
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Diagnóstico</span>
                <p className="text-sm font-bold text-slate-800">{appt.diagnosis}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
               {appt.weightAtVisit && (
                 <div>
                   <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Peso en consulta</span>
                   <p className="text-sm font-black text-violet-600">{appt.weightAtVisit} kg</p>
                 </div>
               )}
               {appt.time && (
                 <div>
                   <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Hora</span>
                   <p className="text-sm text-slate-600">{appt.time}</p>
                 </div>
               )}
            </div>
            {appt.analyticalResults && (
              <div className="pt-2 border-t border-slate-200">
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Analíticas / Notas</span>
                <p className="text-xs font-mono text-slate-600 whitespace-pre-wrap bg-white p-3 rounded-lg border border-slate-200">{appt.analyticalResults}</p>
              </div>
            )}
          </div>
        );
      case 'Vaccine':
        const vaccine = record.details as Vaccine;
        return <p className="text-sm text-slate-600 mt-1">Vacuna: <strong>{vaccine.name}</strong> • Próxima: {vaccine.nextDueDate || 'N/A'}</p>;
      default:
        return <p className="text-sm text-slate-600 mt-1">{record.description}</p>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Vaccine': return '💉';
      case 'Deworming': return '💊';
      case 'Appointment': return '🩺';
      case 'Pathology': return '🚑';
      default: return '📄';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Historial Clínico</h2>
          <p className="text-slate-500 font-medium">Cronología de salud de {selectedPet.name}</p>
        </div>
        <Button onClick={openAddRecordModal} variant="primary">Añadir Registro Clínico</Button>
      </div>

      <div className="space-y-6">
        {petHealthRecords.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-slate-400 italic">No hay registros de salud todavía.</p>
          </Card>
        ) : (
          petHealthRecords.map((record) => (
            <Card key={record.id} className="relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex gap-4">
                   <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-xl shrink-0 shadow-sm">
                      {getTypeIcon(record.type)}
                   </div>
                   <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{record.date}</span>
                        <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-[9px] font-black uppercase">{record.type}</span>
                      </div>
                      <h3 className="text-lg font-black text-slate-800 leading-tight">{record.description}</h3>
                      {record.veterinarian && <p className="text-xs text-indigo-500 font-bold mt-1">🏥 {record.veterinarian}</p>}
                   </div>
                </div>
                <div className="flex gap-2">
                   <Button variant="secondary" size="sm" onClick={() => { setEditingRecord(record); setIsModalOpen(true); }}>Editar</Button>
                   <Button variant="danger" size="sm" onClick={() => { if(confirm('¿Eliminar?')) deleteHealthRecord(record.id); }}>Eliminar</Button>
                </div>
              </div>
              {renderRecordDetails(record)}
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingRecord ? 'Editar Registro' : 'Nuevo Registro de Salud'}>
        <HealthRecordForm petId={selectedPet.id} record={editingRecord} onSubmit={handleFormSubmit} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
};

export default HealthRecords;
