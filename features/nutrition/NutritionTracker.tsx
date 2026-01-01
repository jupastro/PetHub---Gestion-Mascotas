import React, { useContext, useState, useMemo } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import NutritionLogForm from './NutritionLogForm';
import { NutritionLogEntry } from '../../types';
import Input from '../../components/Input';

const NutritionTracker: React.FC = () => {
  const petContext = useContext(PetContext);
  const { selectedPet, nutritionLogs, addNutritionLog, updateNutritionLog, deleteNutritionLog } = petContext!;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<NutritionLogEntry | undefined>(undefined);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const petId = selectedPet?.id;

  const logsForSelectedDate = useMemo(
    () =>
      petId ? nutritionLogs
        .filter((log) => log.petId === petId && log.date === selectedDate)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()) : [],
    [nutritionLogs, petId, selectedDate]
  );

  const totalCaloriesToday = useMemo(() => {
    return logsForSelectedDate.reduce((sum, log) => sum + (log.totalCalories || 0), 0);
  }, [logsForSelectedDate]);

  if (!selectedPet) {
    return (
      <div className="text-center p-6 text-gray-600">
        <h2 className="text-2xl font-semibold mb-4">No hay mascota seleccionada</h2>
        <p>Por favor, selecciona una mascota para gestionar su nutrición.</p>
      </div>
    );
  }

  const openAddLogModal = () => {
    setEditingLog(undefined);
    setIsModalOpen(true);
  };

  const openEditLogModal = (log: NutritionLogEntry) => {
    setEditingLog(log);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (log: NutritionLogEntry) => {
    if (editingLog) {
      updateNutritionLog(log);
    } else {
      addNutritionLog(log);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este registro de nutrición?')) {
      deleteNutritionLog(id);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Nutrición de {selectedPet.name}</h2>

      <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
        <Input
          id="nutritionDate"
          label="Fecha"
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="mb-4 sm:mb-0 sm:mr-4"
        />
        <Button onClick={openAddLogModal} variant="primary">
          Registrar Comida
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Resumen Diario">
          <p className="text-gray-700 mb-2"><strong>Total Calorías (Estimado):</strong> {totalCaloriesToday.toFixed(0)} kcal</p>
          <p className="text-sm text-gray-500 italic">
            El plan dietético personalizado y las alertas por excesos se mostrarán aquí en versiones futuras.
          </p>
        </Card>

        <Card title="Registros de Comida">
          {logsForSelectedDate.length === 0 ? (
            <p className="text-gray-600 text-center">No hay registros de comida para esta fecha.</p>
          ) : (
            <ul className="space-y-4">
              {logsForSelectedDate.map((log) => (
                <li key={log.id} className="border-b pb-2 last:border-b-0 flex justify-between items-center">
                  <div>
                    <p className="text-lg font-semibold text-gray-800">{log.food.name} ({log.mealType})</p>
                    <p className="text-gray-700 text-sm">{log.amount}g - {log.totalCalories?.toFixed(0) || 'N/A'} kcal</p>
                    {log.food.brand && <p className="text-gray-600 text-xs">Marca: {log.food.brand}</p>}
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="secondary" size="sm" onClick={() => openEditLogModal(log)}>
                      Editar
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(log.id)}>
                      Eliminar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingLog ? 'Editar Registro de Nutrición' : 'Añadir Registro de Nutrición'}>
        <NutritionLogForm
          petId={selectedPet.id}
          logEntry={editingLog}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default NutritionTracker;