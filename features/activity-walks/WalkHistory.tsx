import React, { useContext, useMemo } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import { WalkEntry } from '../../types';
import { useState } from 'react';

const WalkHistory: React.FC = () => {
  const petContext = useContext(PetContext);
  const { selectedPet, walkEntries, deleteWalkEntry } = petContext!;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWalk, setSelectedWalk] = useState<WalkEntry | null>(null);

  const petId = selectedPet?.id;

  const petWalks = useMemo(
    () => petId ? walkEntries.filter((walk) => walk.petId === petId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [],
    [walkEntries, petId]
  );

  if (!selectedPet) {
    return (
      <div className="text-center p-6 text-gray-600">
        <h2 className="text-2xl font-semibold mb-4">No hay mascota seleccionada</h2>
        <p>Por favor, selecciona una mascota para ver su historial de paseos.</p>
      </div>
    );
  }

  const viewWalkDetails = (walk: WalkEntry) => {
    setSelectedWalk(walk);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este paseo?')) {
      deleteWalkEntry(id);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Historial de Paseos de {selectedPet.name}</h2>

      <Card title="Paseos Anteriores">
        {petWalks.length === 0 ? (
          <p className="text-gray-600 text-center">No hay paseos registrados para esta mascota.</p>
        ) : (
          <ul className="space-y-4">
            {petWalks.map((walk) => (
              <li key={walk.id} className="border-b pb-2 last:border-b-0 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div className="mb-2 sm:mb-0">
                  <p className="text-sm text-gray-500">{walk.date} ({walk.startTime} - {walk.endTime})</p>
                  <p className="text-lg font-semibold text-gray-800">{walk.distanceKm} km</p>
                  <p className="text-gray-700">{walk.durationMinutes} minutos</p>
                </div>
                <div className="flex space-x-2">
                  <Button variant="secondary" size="sm" onClick={() => viewWalkDetails(walk)}>
                    Ver Ruta
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(walk.id)}>
                    Eliminar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Detalles del Paseo">
        {selectedWalk && (
          <div>
            <p className="mb-2"><strong className="text-gray-800">Fecha:</strong> {selectedWalk.date}</p>
            <p className="mb-2"><strong className="text-gray-800">Duración:</strong> {selectedWalk.durationMinutes} minutos</p>
            <p className="mb-2"><strong className="text-gray-800">Distancia:</strong> {selectedWalk.distanceKm} km</p>
            <h4 className="text-lg font-semibold mt-4 mb-2">Ruta del Paseo:</h4>
            <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
              <img
                src={`https://picsum.photos/600/300?random=${selectedWalk.id}`}
                alt="Mapa de ruta"
                className="w-full h-full object-cover"
              />
              <p className="absolute text-gray-500 text-lg">Mapa de la ruta (placeholder)</p>
            </div>
            {selectedWalk.notes && <p className="mt-4"><strong className="text-gray-800">Notas:</strong> {selectedWalk.notes}</p>}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default WalkHistory;