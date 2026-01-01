import React, { useState, useEffect } from 'react';
import { NutritionLogEntry, FoodItem } from '../../types';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';

interface NutritionLogFormProps {
  petId: string;
  logEntry?: NutritionLogEntry;
  onSubmit: (log: NutritionLogEntry) => void;
  onCancel: () => void;
}

const foodTypeOptions = [
  { value: 'Pienso', label: 'Pienso' },
  { value: 'Comida húmeda', label: 'Comida Húmeda' },
  { value: 'Casera', label: 'Comida Casera' },
  { value: 'Snack', label: 'Premio/Snack' },
];

const mealTypeOptions = [
  { value: 'Desayuno', label: 'Desayuno' },
  { value: 'Almuerzo', label: 'Almuerzo' },
  { value: 'Cena', label: 'Cena' },
  { value: 'Snack', label: 'Snack' },
  { value: 'Medicación', label: 'Medicación (con comida)' },
];

const NutritionLogForm: React.FC<NutritionLogFormProps> = ({ petId, logEntry, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<NutritionLogEntry>({
    id: logEntry?.id || crypto.randomUUID(),
    petId: petId,
    date: logEntry?.date || new Date().toISOString().split('T')[0],
    mealType: logEntry?.mealType || 'Desayuno',
    food: logEntry?.food || { name: '', type: 'Pienso' },
    amount: logEntry?.amount || 0,
    totalCalories: logEntry?.totalCalories || 0,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (logEntry) {
      setFormData(logEntry);
    }
  }, [logEntry]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    if (id === 'foodName' || id === 'foodType' || id === 'foodBrand' || id === 'foodComposition' || id === 'foodCaloriesPerUnit') {
      setFormData((prev) => ({
        ...prev,
        food: {
          ...prev.food,
          [id.replace('food', '').toLowerCase()]: value, // Adjust for nested food object
          name: id === 'foodName' ? value : prev.food.name,
          type: id === 'foodType' ? (value as 'Pienso' | 'Comida húmeda' | 'Casera' | 'Snack') : prev.food.type,
          brand: id === 'foodBrand' ? value : prev.food.brand,
          composition: id === 'foodComposition' ? value : prev.food.composition,
          caloriesPerUnit: id === 'foodCaloriesPerUnit' ? parseFloat(value) : prev.food.caloriesPerUnit,
        },
      }));
    } else if (id === 'amount' || id === 'totalCalories') {
      setFormData((prev) => ({
        ...prev,
        [id]: parseFloat(value),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [id]: value,
      }));
    }
    setErrors((prev) => ({ ...prev, [id]: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.food.name.trim()) newErrors.foodName = 'El nombre del alimento es requerido.';
    if (formData.amount <= 0) newErrors.amount = 'La cantidad debe ser mayor a 0.';
    if (formData.food.caloriesPerUnit && formData.food.caloriesPerUnit <= 0) newErrors.foodCaloriesPerUnit = 'Las calorías por unidad deben ser mayores a 0.';
    return newErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Calculate total calories if caloriesPerUnit is provided
    const updatedFormData = { ...formData };
    if (updatedFormData.food.caloriesPerUnit && updatedFormData.amount) {
      updatedFormData.totalCalories = updatedFormData.food.caloriesPerUnit * (updatedFormData.amount / 100); // Assuming caloriesPerUnit is per 100g
    } else {
      updatedFormData.totalCalories = 0; // Or whatever default/fallback is appropriate
    }

    onSubmit(updatedFormData);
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
      <Select
        id="mealType"
        label="Tipo de Comida"
        options={mealTypeOptions}
        value={formData.mealType}
        onChange={handleChange}
        required
      />
      <Input
        id="foodName"
        label="Nombre del Alimento"
        type="text"
        value={formData.food.name}
        onChange={handleChange}
        error={errors.foodName}
        required
      />
      <Select
        id="foodType"
        label="Tipo de Alimento"
        options={foodTypeOptions}
        value={formData.food.type}
        onChange={handleChange}
        required
      />
      <Input
        id="foodBrand"
        label="Marca (Opcional)"
        type="text"
        value={formData.food.brand || ''}
        onChange={handleChange}
      />
      <Input
        id="foodComposition"
        label="Composición (Opcional, e.g., '30% Prot.')"
        type="text"
        value={formData.food.composition || ''}
        onChange={handleChange}
      />
      <Input
        id="foodCaloriesPerUnit"
        label="Calorías por 100g (Opcional)"
        type="number"
        step="0.1"
        value={formData.food.caloriesPerUnit || ''}
        onChange={handleChange}
        error={errors.foodCaloriesPerUnit}
        min="0"
      />
      <Input
        id="amount"
        label="Cantidad (gramos)"
        type="number"
        step="1"
        value={formData.amount}
        onChange={handleChange}
        error={errors.amount}
        min="0"
        required
      />

      <div className="flex justify-end space-x-2 mt-6">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary">
          {logEntry ? 'Guardar Cambios' : 'Añadir Registro'}
        </Button>
      </div>
    </form>
  );
};

export default NutritionLogForm;
