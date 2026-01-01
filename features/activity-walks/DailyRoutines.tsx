import React, { useContext, useState, useMemo } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import DailyRoutineForm from './DailyRoutineForm';
import { DailyRoutine } from '../../types';
import Input from '../../components/Input';

const DailyRoutines: React.FC = () => {
  const petContext = useContext(PetContext);
  const { selectedPet, dailyRoutines, addDailyRoutine, updateDailyRoutine, deleteDailyRoutine } = petContext!;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<DailyRoutine | undefined>(undefined);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const petId = selectedPet?.id;

  const routinesForSelectedDate = useMemo(
    () =>
      petId ? dailyRoutines
        .filter((routine) => routine.petId === petId && routine.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)) : [],
    [dailyRoutines, petId, selectedDate]
  );

  if (!selectedPet) {
    return (
      <div className="text-center p-6 text-gray-600">
        <h2 className="text-2xl font-semibold mb-4">No hay mascota seleccionada</h2>
        <p>Por favor, selecciona una mascota para gestionar sus rutinas diarias.</p>
      </div>
    );
  }

  const openAddRoutineModal = () => {
    setEditingRoutine(undefined);
    setIsModalOpen(true);
  };

  const openEditRoutineModal = (routine: DailyRoutine) => {
    setEditingRoutine(routine);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (routine: DailyRoutine) => {
    if (editingRoutine) {
      updateDailyRoutine(routine);
    } else {
      addDailyRoutine(routine);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta rutina?')) {
      deleteDailyRoutine(id);
    }
  };

  const toggleRoutineCompletion = (routine: DailyRoutine) => {
    updateDailyRoutine({ ...routine, completed: !routine.completed });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Rutinas Diarias de {selectedPet.name}</h2>

      <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
        <Input
          id="routineDate"
          label="Fecha"
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="mb-4 sm:mb-0 sm:mr-4"
        />
        <Button onClick={openAddRoutineModal} variant="primary">
          Añadir Rutina
        </Button>
      </div>

      <Card title="Rutinas Programadas">
        {routinesForSelectedDate.length === 0 ? (
          <p className="text-gray-600 text-center">No hay rutinas programadas para esta fecha.</p>
        ) : (
          <ul className="space-y-4">
            {routinesForSelectedDate.map((routine) => (
              <li key={routine.id} className="border-b pb-2 last:border-b-0 flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={routine.completed}
                    onChange={() => toggleRoutineCompletion(routine)}
                    className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded mr-3"
                  />
                  <div>
                    <p className={`text-lg font-semibold text-gray-800 ${routine.completed ? 'line-through text-gray-500' : ''}`}>
                      {routine.time} - {routine.description}
                    </p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="secondary" size="sm" onClick={() => openEditRoutineModal(routine)}>
                    Editar
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(routine.id)}>
                    Eliminar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingRoutine ? 'Editar Rutina' : 'Añadir Rutina'}>
        <DailyRoutineForm
          petId={selectedPet.id}
          routine={editingRoutine}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default DailyRoutines;