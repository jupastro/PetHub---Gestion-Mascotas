
import React, { useState, useEffect } from 'react';
import { HealthRecord, Vaccine, Deworming, Pathology, Allergy, Appointment } from '../../types';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';

interface HealthRecordFormProps {
  petId: string;
  record?: HealthRecord;
  onSubmit: (record: HealthRecord) => void;
  onCancel: () => void;
}

const recordTypeOptions = [
  { value: 'Vaccine', label: 'Vacuna' },
  { value: 'Deworming', label: 'Desparasitación' },
  { value: 'Pathology', label: 'Patología' },
  { value: 'Allergy', label: 'Alergia' },
  { value: 'Appointment', label: 'Cita Veterinaria' },
  { value: 'Other', label: 'Otro' },
];

const HealthRecordForm: React.FC<HealthRecordFormProps> = ({ petId, record, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<HealthRecord>({
    id: record?.id || crypto.randomUUID(),
    petId: petId,
    type: record?.type || 'Other',
    date: record?.date || new Date().toISOString().split('T')[0],
    description: record?.description || '',
    details: record?.details || undefined,
    veterinarian: record?.veterinarian || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (record) {
      setFormData(record);
    }
  }, [record]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
    setErrors((prev) => ({ ...prev, [id]: '' }));
  };

  const handleDetailChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        [id]: id === 'weightAtVisit' ? parseFloat(value) : value,
      },
    }));
    setErrors((prev) => ({ ...prev, [id]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.description.trim()) newErrors.description = 'La descripción es requerida.';
    if (!formData.date) newErrors.date = 'La fecha es requerida.';
    return newErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSubmit(formData);
  };

  const renderDetailsForm = () => {
    switch (formData.type) {
      case 'Vaccine':
        const vaccineDetails = (formData.details || {}) as Vaccine;
        return (
          <>
            <Input id="name" label="Nombre de la Vacuna" type="text" value={vaccineDetails.name || ''} onChange={handleDetailChange} required />
            <Input id="nextDueDate" label="Próxima Dosis" type="date" value={vaccineDetails.nextDueDate || ''} onChange={handleDetailChange} />
          </>
        );
      case 'Deworming':
        const dewormingDetails = (formData.details || {}) as Deworming;
        return (
          <>
            <Input id="type" label="Tipo de Desparasitación" type="text" value={dewormingDetails.type || ''} onChange={handleDetailChange} required />
            <Input id="nextDueDate" label="Próxima Dosis" type="date" value={dewormingDetails.nextDueDate || ''} onChange={handleDetailChange} />
          </>
        );
      case 'Pathology':
        const pathologyDetails = (formData.details || {}) as Pathology;
        return (
          <>
            <Input id="name" label="Nombre de la Patología" type="text" value={pathologyDetails.name || ''} onChange={handleDetailChange} required />
            <Input id="diagnosisDate" label="Fecha de Diagnóstico" type="date" value={pathologyDetails.diagnosisDate || ''} onChange={handleDetailChange} />
            <textarea id="treatment" className="mt-1 block w-full rounded-xl border-slate-200 shadow-sm focus:border-violet-500 focus:ring-violet-500 sm:text-sm p-3 bg-slate-50" placeholder="Tratamiento" rows={3} value={pathologyDetails.treatment || ''} onChange={handleDetailChange}></textarea>
          </>
        );
      case 'Appointment':
        const appointmentDetails = (formData.details || {}) as Appointment;
        return (
          <div className="space-y-4">
            <Input id="reason" label="Razón de la Cita" type="text" value={appointmentDetails.reason || ''} onChange={handleDetailChange} required />
            <div className="grid grid-cols-2 gap-4">
              <Input id="time" label="Hora" type="time" value={appointmentDetails.time || ''} onChange={handleDetailChange} />
              <Input id="weightAtVisit" label="Peso en Consulta (kg)" type="number" step="0.1" value={appointmentDetails.weightAtVisit || ''} onChange={handleDetailChange} />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Diagnóstico Profesional</label>
              <textarea id="diagnosis" className="mt-1 block w-full rounded-xl border-slate-200 shadow-sm focus:border-violet-500 focus:ring-violet-500 sm:text-sm p-3 bg-slate-50" placeholder="Escribe el diagnóstico del veterinario..." rows={2} value={appointmentDetails.diagnosis || ''} onChange={handleDetailChange}></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Resultados de Analíticas / Notas Médicas</label>
              <textarea id="analyticalResults" className="mt-1 block w-full rounded-xl border-slate-200 shadow-sm focus:border-violet-500 focus:ring-violet-500 sm:text-sm p-3 bg-slate-50 font-mono text-xs" placeholder="Ingresa valores de analíticas de sangre, orina, etc." rows={4} value={appointmentDetails.analyticalResults || ''} onChange={handleDetailChange}></textarea>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-2 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select id="type" label="Tipo de Registro" options={recordTypeOptions} value={formData.type} onChange={handleChange} required />
        <Input id="date" label="Fecha" type="date" value={formData.date} onChange={handleChange} required />
      </div>
      
      <Input id="description" label="Título / Descripción" type="text" value={formData.description} onChange={handleChange} placeholder="Ej: Revisión Anual" required />
      <Input id="veterinarian" label="Clínica / Veterinario" type="text" value={formData.veterinarian || ''} onChange={handleChange} placeholder="Ej: Dr. García - VetCare Center" />

      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mt-4">
        <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">Detalles Clínicos</h4>
        {renderDetailsForm()}
      </div>

      <div className="flex justify-end gap-3 mt-8">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" variant="primary">Guardar Registro</Button>
      </div>
    </form>
  );
};

export default HealthRecordForm;
