import React, { useState, useEffect } from 'react';
import { DailyRoutine } from '../../types';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Select from '../../components/Select';

interface DailyRoutineFormProps {
  petId: string;
  routine?: DailyRoutine;
  onSubmit: (routine: DailyRoutine) => void;
  onCancel: () => void;
}

const routineTypeOptions = [
  { value: 'Alimentación', label: 'Alimentación' },
  { value: 'Medicación', label: 'Medicación' },
  { value: 'Paseo', label: 'Paseo' },
  { value: 'Descanso', label: 'Descanso' },
  { value: 'Juego', label: 'Juego' },
  { value: 'Otro', label: 'Otro' },
];

const DailyRoutineForm: React.FC<DailyRoutineFormProps> = ({ petId, routine, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<DailyRoutine>({
    id: routine?.id || crypto.randomUUID(),
    petId: petId,
    date: routine?.date || new Date().toISOString().split('T')[0],
    description: routine?.description || 'Alimentación',
    time: routine?.time || '08:00',
    completed: routine?.completed || false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (routine) {
      setFormData(routine);
    }
  }, [routine]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    const isChecked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [id]: type === 'checkbox' ? isChecked : value,
    }));
    setErrors((prev) => ({ ...prev, [id]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.description.trim()) newErrors.description = 'La descripción es requerida.';
    if (!formData.date) newErrors.date = 'La fecha es requerida.';
    if (!formData.time) newErrors.time = 'La hora es requerida.';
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

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4">
      <Input
        id="date"
        label="Fecha"
        type="date"
        value={formData.date}
        onChange={handleChange}
        error={errors.date}
        required
      />
      <Input
        id="time"
        label="Hora"
        type="time"
        value={formData.time}
        onChange={handleChange}
        error={errors.time}
        required
      />
      <Select
        id="description"
        label="Tipo de Rutina"
        options={routineTypeOptions}
        value={formData.description}
        onChange={handleChange}
        required
      />
      <div className="flex items-center">
        <input
          id="completed"
          type="checkbox"
          checked={formData.completed}
          onChange={handleChange}
          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
        />
        <label htmlFor="completed" className="ml-2 block text-sm text-gray-900">
          Completada
        </label>
      </div>

      <div className="flex justify-end space-x-2 mt-6">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary">
          {routine ? 'Guardar Cambios' : 'Añadir Rutina'}
        </Button>
      </div>
    </form>
  );
};

export default DailyRoutineForm;
