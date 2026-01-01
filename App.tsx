
import React, { useState, useEffect, createContext, useCallback } from 'react';
import { HashRouter as Router, Route, Routes } from 'react-router-dom';
import {
  Pet,
  HealthRecord,
  NutritionLogEntry,
  WalkEntry,
  Appointment,
  DailyRoutine,
  Species,
  Sex,
  ActivityLevel,
  BodyCondition,
} from './types';
import {
  loadPets, savePets,
  loadHealthRecords, saveHealthRecords,
  loadNutritionLogs, saveNutritionLogs,
  loadWalkEntries, saveWalkEntries,
  loadAppointments, saveAppointments,
  loadDailyRoutines, saveDailyRoutines,
} from './utils/localStorageHelpers';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Modal from './components/Modal';
import PetForm from './features/pet-profile/PetForm';

import Dashboard from './features/dashboard/Dashboard';
import PetProfile from './features/pet-profile/PetProfile';
import HealthVetPage from './features/health-vet/HealthVetPage';
import NutritionPage from './features/nutrition/NutritionPage';
import ActivityWalksPage from './features/activity-walks/ActivityWalksPage';
import RiskPreventionPage from './features/risk-prevention/RiskPreventionPage';
import AIAssistant from './features/knowledge-ai/AIAssistant';

// Define the shape of the context value
interface PetContextType {
  pets: Pet[];
  selectedPet: Pet | undefined;
  setSelectedPetId: (id: string) => void;
  addPet: (pet: Pet) => void;
  updatePet: (pet: Pet) => void;
  deletePet: (id: string) => void;
  healthRecords: HealthRecord[];
  addHealthRecord: (record: HealthRecord) => void;
  updateHealthRecord: (record: HealthRecord) => void;
  deleteHealthRecord: (id: string) => void;
  nutritionLogs: NutritionLogEntry[];
  addNutritionLog: (log: NutritionLogEntry) => void;
  updateNutritionLog: (log: NutritionLogEntry) => void;
  deleteNutritionLog: (id: string) => void;
  walkEntries: WalkEntry[];
  addWalkEntry: (entry: WalkEntry) => void;
  updateWalkEntry: (entry: WalkEntry) => void;
  deleteWalkEntry: (id: string) => void;
  appointments: Appointment[];
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (appointment: Appointment) => void;
  deleteAppointment: (id: string) => void;
  dailyRoutines: DailyRoutine[];
  addDailyRoutine: (routine: DailyRoutine) => void;
  updateDailyRoutine: (routine: DailyRoutine) => void;
  deleteDailyRoutine: (id: string) => void;
}

export const PetContext = createContext<PetContextType | undefined>(undefined);

const App: React.FC = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string | undefined>(undefined);
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [nutritionLogs, setNutritionLogs] = useState<NutritionLogEntry[]>([]);
  const [walkEntries, setWalkEntries] = useState<WalkEntry[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [dailyRoutines, setDailyRoutines] = useState<DailyRoutine[]>([]);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddPetModalOpen, setIsAddPetModalOpen] = useState(false);

  // --- MOCK DATA FOR MAX ---
  const initialMockPets: Pet[] = [
    {
      id: 'mock-dog-1',
      name: 'Max',
      species: Species.DOG,
      breed: 'Golden Retriever',
      age: 3,
      weight: 30,
      sex: Sex.MALE,
      isSterilized: true,
      activityLevel: ActivityLevel.HIGH,
      bodyCondition: BodyCondition.IDEAL,
      healthStatus: 'Excelente estado físico',
      profileImageUrl: 'https://images.pexels.com/photos/160846/golden-retriever-dog-ingestion-golden-six-year-old-160846.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    {
      id: 'mock-cat-1',
      name: 'Luna',
      species: Species.CAT,
      breed: 'Común Europeo',
      age: 2,
      weight: 4.2,
      sex: Sex.FEMALE,
      isSterilized: true,
      activityLevel: ActivityLevel.MODERATE,
      bodyCondition: BodyCondition.IDEAL,
      healthStatus: 'Saludable',
      profileImageUrl: 'https://images.pexels.com/photos/1444031/pexels-photo-1444031.jpeg?auto=compress&cs=tinysrgb&w=400',
    }
  ];

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const twoMonthsAgoStr = new Date(Date.now() - 5184000000).toISOString().split('T')[0];

  const initialMockHealth: HealthRecord[] = [
    {
      id: 'h1', petId: 'mock-dog-1', type: 'Vaccine', date: '2023-11-15', description: 'Rabia Anual',
      details: { name: 'Rabia', date: '2023-11-15', nextDueDate: '2024-11-15' } as any, veterinarian: 'VetCare Center'
    },
    {
      id: 'h2', petId: 'mock-dog-1', type: 'Appointment', date: twoMonthsAgoStr, description: 'Chequeo trimestral',
      details: { reason: 'Control peso', weightAtVisit: 28.5, diagnosis: 'Mascota sana, aumento de masa muscular recomendado.' } as any, veterinarian: 'Dr. García'
    },
    {
      id: 'h3', petId: 'mock-dog-1', type: 'Deworming', date: todayStr, description: 'Desparasitación Interna',
      details: { type: 'Interna', date: todayStr, nextDueDate: '2025-02-15' } as any
    }
  ];

  const initialMockNutrition: NutritionLogEntry[] = [
    { id: 'n1', petId: 'mock-dog-1', date: todayStr, mealType: 'Desayuno', amount: 200, totalCalories: 650, food: { name: 'Royal Canin Adult', type: 'Pienso' } },
    { id: 'n2', petId: 'mock-dog-1', date: todayStr, mealType: 'Cena', amount: 200, totalCalories: 650, food: { name: 'Royal Canin Adult', type: 'Pienso' } },
    { id: 'n3', petId: 'mock-dog-1', date: yesterdayStr, mealType: 'Desayuno', amount: 200, totalCalories: 650, food: { name: 'Royal Canin Adult', type: 'Pienso' } }
  ];

  const initialMockWalks: WalkEntry[] = [
    { id: 'w1', petId: 'mock-dog-1', date: todayStr, startTime: '08:00', endTime: '08:45', durationMinutes: 45, distanceKm: 2.3, route: [] },
    { id: 'w2', petId: 'mock-dog-1', date: yesterdayStr, startTime: '19:00', endTime: '20:00', durationMinutes: 60, distanceKm: 3.1, route: [] }
  ];

  // Load data logic
  useEffect(() => {
    const loadedPets = loadPets();
    if (loadedPets.length === 0) {
      setPets(initialMockPets);
      setHealthRecords(initialMockHealth);
      setNutritionLogs(initialMockNutrition);
      setWalkEntries(initialMockWalks);
      setSelectedPetId('mock-dog-1');
    } else {
      setPets(loadedPets);
      setHealthRecords(loadHealthRecords());
      setNutritionLogs(loadNutritionLogs());
      setWalkEntries(loadWalkEntries());
      setAppointments(loadAppointments());
      setDailyRoutines(loadDailyRoutines());
      setSelectedPetId(loadedPets[0].id);
    }
  }, []);

  // Save logic
  useEffect(() => { savePets(pets); }, [pets]);
  useEffect(() => { saveHealthRecords(healthRecords); }, [healthRecords]);
  useEffect(() => { saveNutritionLogs(nutritionLogs); }, [nutritionLogs]);
  useEffect(() => { saveWalkEntries(walkEntries); }, [walkEntries]);
  useEffect(() => { saveAppointments(appointments); }, [appointments]);
  useEffect(() => { saveDailyRoutines(dailyRoutines); }, [dailyRoutines]);

  const selectedPet = selectedPetId ? pets.find((p) => p.id === selectedPetId) : undefined;

  // Management Callbacks
  const addPet = useCallback((newPet: Pet) => {
    const petWithId = { ...newPet, id: crypto.randomUUID() };
    setPets((prev) => [...prev, petWithId]);
    setSelectedPetId(petWithId.id);
  }, []);

  const updatePet = useCallback((updatedPet: Pet) => {
    setPets((prev) => prev.map((p) => (p.id === updatedPet.id ? updatedPet : p)));
  }, []);

  const deletePet = useCallback((id: string) => {
    setPets((prev) => prev.filter((p) => p.id !== id));
    if (selectedPetId === id) setSelectedPetId(undefined);
  }, [selectedPetId]);

  const addHealthRecord = useCallback((record: HealthRecord) => {
    setHealthRecords((prev) => [...prev, { ...record, id: crypto.randomUUID() }]);
  }, []);
  const updateHealthRecord = useCallback((updatedRecord: HealthRecord) => {
    setHealthRecords((prev) => prev.map((r) => (r.id === updatedRecord.id ? updatedRecord : r)));
  }, []);
  const deleteHealthRecord = useCallback((id: string) => {
    setHealthRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const addNutritionLog = useCallback((log: NutritionLogEntry) => {
    setNutritionLogs((prev) => [...prev, { ...log, id: crypto.randomUUID() }]);
  }, []);
  const updateNutritionLog = useCallback((updatedLog: NutritionLogEntry) => {
    setNutritionLogs((prev) => prev.map((l) => (l.id === updatedLog.id ? updatedLog : l)));
  }, []);
  const deleteNutritionLog = useCallback((id: string) => {
    setNutritionLogs((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const addWalkEntry = useCallback((entry: WalkEntry) => {
    setWalkEntries((prev) => [...prev, { ...entry, id: crypto.randomUUID() }]);
  }, []);
  const updateWalkEntry = useCallback((updatedEntry: WalkEntry) => {
    setWalkEntries((prev) => prev.map((e) => (e.id === updatedEntry.id ? updatedEntry : e)));
  }, []);
  const deleteWalkEntry = useCallback((id: string) => {
    setWalkEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const addAppointment = useCallback((appointment: Appointment) => {
    setAppointments((prev) => [...prev, { ...appointment, id: crypto.randomUUID() }]);
  }, []);
  const updateAppointment = useCallback((updatedAppointment: Appointment) => {
    setAppointments((prev) => prev.map((a) => (a.id === updatedAppointment.id ? updatedAppointment : a)));
  }, []);
  const deleteAppointment = useCallback((id: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const addDailyRoutine = useCallback((routine: DailyRoutine) => {
    setDailyRoutines((prev) => [...prev, { ...routine, id: crypto.randomUUID() }]);
  }, []);
  const updateDailyRoutine = useCallback((updatedRoutine: DailyRoutine) => {
    setDailyRoutines((prev) => prev.map((r) => (r.id === updatedRoutine.id ? updatedRoutine : r)));
  }, []);
  const deleteDailyRoutine = useCallback((id: string) => {
    setDailyRoutines((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const petContextValue = React.useMemo(() => ({
    pets, selectedPet, setSelectedPetId, addPet, updatePet, deletePet,
    healthRecords, addHealthRecord, updateHealthRecord, deleteHealthRecord,
    nutritionLogs, addNutritionLog, updateNutritionLog, deleteNutritionLog,
    walkEntries, addWalkEntry, updateWalkEntry, deleteWalkEntry,
    appointments, addAppointment, updateAppointment, deleteAppointment,
    dailyRoutines, addDailyRoutine, updateDailyRoutine, deleteDailyRoutine,
  }), [pets, selectedPet, healthRecords, nutritionLogs, walkEntries, appointments, dailyRoutines]);

  return (
    <Router>
      <PetContext.Provider value={petContextValue}>
        <div className="flex min-h-screen bg-gray-100">
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} pets={pets} selectedPetId={selectedPetId} onSelectPet={setSelectedPetId} onAddPet={() => setIsAddPetModalOpen(true)} />
          <div className="flex-1 flex flex-col md:ml-64">
            <Navbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
            <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/pet-profile" element={<PetProfile />} />
                <Route path="/health-vet" element={<HealthVetPage />} />
                <Route path="/nutrition" element={<NutritionPage />} />
                <Route path="/activity" element={<ActivityWalksPage />} />
                <Route path="/risks" element={<RiskPreventionPage />} />
                <Route path="/ai-assistant" element={<AIAssistant />} />
                <Route path="*" element={<Dashboard />} />
              </Routes>
            </main>
          </div>
        </div>
        <Modal isOpen={isAddPetModalOpen} onClose={() => setIsAddPetModalOpen(false)} title="Añadir Nueva Mascota">
          <PetForm onSubmit={(newPet) => { addPet(newPet); setIsAddPetModalOpen(false); }} onCancel={() => setIsAddPetModalOpen(false)} />
        </Modal>
      </PetContext.Provider>
    </Router>
  );
};

export default App;
