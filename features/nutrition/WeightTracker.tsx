import React, { useContext, useState, useMemo } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface WeightEntry {
  date: string; // YYYY-MM-DD
  weight: number; // in kg
}

const WeightTracker: React.FC = () => {
  const petContext = useContext(PetContext);
  const { selectedPet, updatePet } = petContext;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newWeight, setNewWeight] = useState<number | ''>('');
  const [newWeightDate, setNewWeightDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState<string>('');

  // Simulating a more detailed weight history by parsing health records or keeping a separate state
  // For MVP, we'll store weight history directly in pet object as stringified JSON or similar
  const getWeightHistory = (): WeightEntry[] => {
    if (!selectedPet?.healthStatus) return [{date: 'N/A', weight: selectedPet?.weight || 0}]; // Fallback
    try {
      // Assuming healthStatus could contain a JSON string of weight history.
      // This is a simplification; a real app would have a dedicated weight history array.
      const historyMatch = selectedPet.healthStatus.match(/WeightHistory: (\[.*?\])/);
      if (historyMatch && historyMatch[1]) {
        const history = JSON.parse(historyMatch[1]) as WeightEntry[];
        // Ensure the current weight is always included and sorted
        const currentWeightEntry = { date: newWeightDate, weight: selectedPet.weight };
        const combinedHistory = [...history.filter(entry => entry.date !== currentWeightEntry.date), currentWeightEntry];
        return combinedHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      }
    } catch (e) {
      console.error('Error parsing weight history from healthStatus:', e);
    }
    return [{ date: newWeightDate, weight: selectedPet?.weight || 0 }]; // Fallback if no history or parse error
  };

  const weightHistory = useMemo(() => {
    if (!selectedPet) return [];
    // For this MVP, let's create a simple mock history based on the current weight
    // In a real app, this would be stored as an array of WeightEntry
    const mockHistory: WeightEntry[] = [
      { date: '2023-01-01', weight: selectedPet.weight - 2 },
      { date: '2023-03-15', weight: selectedPet.weight - 1 },
      { date: '2023-06-01', weight: selectedPet.weight },
      { date: '2023-09-20', weight: selectedPet.weight + 0.5 },
      { date: new Date().toISOString().split('T')[0], weight: selectedPet.weight },
    ];

    // Filter out duplicates and sort by date
    const uniqueHistory = Array.from(new Map(mockHistory.map(item => [item.date, item])).values());
    return uniqueHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  }, [selectedPet]);


  if (!selectedPet) {
    return (
      <div className="text-center p-6 text-gray-600">
        <h2 className="text-2xl font-semibold mb-4">No hay mascota seleccionada</h2>
        <p>Por favor, selecciona una mascota para registrar su peso.</p>
      </div>
    );
  }

  const handleAddWeight = () => {
    if (newWeight === '' || newWeight <= 0) {
      setError('Por favor, introduce un peso válido.');
      return;
    }

    // In a real app, this would update a dedicated weight history.
    // For MVP, we'll simulate by updating the pet's current weight.
    const updatedPet = { ...selectedPet, weight: newWeight };
    updatePet(updatedPet); // Update current weight

    // Optionally, if we had a proper weight history array in Pet:
    // const newHistory = [...selectedPet.weightHistory, { date: newWeightDate, weight: newWeight }];
    // updatePet({ ...selectedPet, weightHistory: newHistory });

    setNewWeight('');
    setError('');
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Control de Peso de {selectedPet.name}</h2>

      <div className="flex justify-end mb-6">
        <Button onClick={() => setIsModalOpen(true)} variant="primary">
          Registrar Peso
        </Button>
      </div>

      <Card title="Evolución del Peso">
        {weightHistory.length <= 1 ? (
          <p className="text-gray-600 text-center">No hay suficientes registros de peso para mostrar la evolución.</p>
        ) : (
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={weightHistory}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis label={{ value: 'Peso (kg)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Line type="monotone" dataKey="weight" stroke="#8884d8" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Registrar Nuevo Peso">
        <Input
          id="newWeight"
          label="Peso (kg)"
          type="number"
          step="0.1"
          value={newWeight}
          onChange={(e) => {
            setNewWeight(parseFloat(e.target.value));
            setError('');
          }}
          error={error}
          min="0.1"
          required
        />
        <Input
          id="newWeightDate"
          label="Fecha"
          type="date"
          value={newWeightDate}
          onChange={(e) => setNewWeightDate(e.target.value)}
          required
        />
        <div className="flex justify-end mt-4">
          <Button onClick={handleAddWeight} variant="primary">
            Guardar Peso
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default WeightTracker;