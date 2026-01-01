import React, { useContext, useState, useEffect } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import PetForm from './PetForm';
import { Pet } from '../../types';
import { getBreedHealthTips } from '../../services/geminiService';

const PetProfile: React.FC = () => {
  const petContext = useContext(PetContext);
  const { selectedPet, updatePet } = petContext!;
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // AI Tips State
  const [healthTips, setHealthTips] = useState<string | null>(null);
  const [isLoadingTips, setIsLoadingTips] = useState(false);

  useEffect(() => {
    const fetchTips = async () => {
      if (selectedPet) {
        setIsLoadingTips(true);
        const tips = await getBreedHealthTips(selectedPet.breed, selectedPet.species);
        setHealthTips(tips);
        setIsLoadingTips(false);
      }
    };

    fetchTips();
  }, [selectedPet?.id, selectedPet?.breed, selectedPet?.species]);

  if (!selectedPet) {
    return (
      <div className="text-center p-6 text-gray-600">
        <h2 className="text-2xl font-extrabold mb-4">No hay mascota seleccionada</h2>
        <p>Por favor, añade una mascota o selecciónala desde la barra lateral.</p>
        <Button onClick={() => setIsModalOpen(true)} className="mt-4">
          Añadir Mascota
        </Button>
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Añadir Nueva Mascota">
          <PetForm onSubmit={(pet) => {
            updatePet(pet);
            setIsModalOpen(false);
          }} onCancel={() => setIsModalOpen(false)} />
        </Modal>
      </div>
    );
  }

  const handleEditPet = (updatedPet: Pet) => {
    updatePet(updatedPet);
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Perfil de {selectedPet.name}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="col-span-1 md:col-span-2 lg:col-span-1 border-t-4 border-indigo-500">
          <div className="flex flex-col items-center">
            <div className="relative">
              <img
                src={selectedPet.profileImageUrl || 'https://picsum.photos/150/150'}
                alt={`Foto de ${selectedPet.name}`}
                className="w-32 h-32 rounded-full object-cover shadow-lg mb-4 border-2 border-white"
              />
              <div className="absolute bottom-4 right-0 bg-green-500 w-6 h-6 rounded-full border-2 border-white"></div>
            </div>
            <h3 className="text-2xl font-extrabold text-gray-800 mb-1">{selectedPet.name}</h3>
            <p className="text-indigo-600 font-semibold">{selectedPet.species} - {selectedPet.breed}</p>
            <Button onClick={() => setIsModalOpen(true)} className="mt-6 w-full" variant="secondary">
              Editar Perfil
            </Button>
          </div>
        </Card>

        {/* Basic Data Card */}
        <Card title="Datos Básicos" className="col-span-1">
          <ul className="space-y-4 text-gray-700">
            <li className="flex justify-between border-b pb-2">
              <strong className="text-gray-800">Edad:</strong> 
              <span>{selectedPet.age} años</span>
            </li>
            <li className="flex justify-between border-b pb-2">
              <strong className="text-gray-800">Peso:</strong> 
              <span>{selectedPet.weight} kg</span>
            </li>
            <li className="flex justify-between border-b pb-2">
              <strong className="text-gray-800">Sexo:</strong> 
              <span>{selectedPet.sex}</span>
            </li>
            <li className="flex justify-between">
              <strong className="text-gray-800">Esterilizado/a:</strong> 
              <span className={selectedPet.isSterilized ? 'text-green-600 font-bold' : 'text-gray-500'}>
                {selectedPet.isSterilized ? 'Sí' : 'No'}
              </span>
            </li>
          </ul>
        </Card>

        {/* Dynamic Parameters Card */}
        <Card title="Bienestar Actual" className="col-span-1">
          <ul className="space-y-4 text-gray-700">
            <li className="flex flex-col">
              <strong className="text-gray-800 text-sm uppercase tracking-wider">Actividad:</strong> 
              <span className="text-lg font-semibold text-indigo-700">{selectedPet.activityLevel}</span>
            </li>
            <li className="flex flex-col">
              <strong className="text-gray-800 text-sm uppercase tracking-wider">Condición:</strong> 
              <span className="text-lg font-semibold text-indigo-700">{selectedPet.bodyCondition}</span>
            </li>
            <li className="flex flex-col">
              <strong className="text-gray-800 text-sm uppercase tracking-wider">Estado de Salud:</strong> 
              <span className="text-lg font-semibold text-indigo-700">{selectedPet.healthStatus}</span>
            </li>
          </ul>
        </Card>

        {/* AI Health Tips Card */}
        <Card 
          title="💡 Consejos de Salud por Raza (IA)" 
          className="col-span-1 md:col-span-2 lg:col-span-3 bg-indigo-50 border border-indigo-100"
        >
          {isLoadingTips ? (
            <div className="flex flex-col items-center py-6">
              <LoadingSpinner />
              <p className="text-indigo-600 mt-2 font-medium animate-pulse">
                Investigando predisposiciones para {selectedPet.breed}...
              </p>
            </div>
          ) : (
            <div className="prose prose-indigo max-w-none text-gray-700">
              <p className="text-sm text-indigo-800 mb-4 bg-white/50 p-3 rounded-lg border border-indigo-200">
                Basado en el análisis de IA para la raza <strong>{selectedPet.breed}</strong>:
              </p>
              <div className="whitespace-pre-wrap leading-relaxed text-base font-medium">
                {healthTips || "No hay consejos disponibles en este momento."}
              </div>
              <p className="mt-4 text-[10px] text-gray-400 italic text-right">
                * Información generada automáticamente por IA con fines informativos. Consulta siempre a tu veterinario.
              </p>
            </div>
          )}
        </Card>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Editar Perfil de ${selectedPet.name}`}>
        <PetForm pet={selectedPet} onSubmit={handleEditPet} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
};

export default PetProfile;
