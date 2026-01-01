import { Pet, HealthRecord, NutritionLogEntry, WalkEntry, Appointment, DailyRoutine } from '../types';

export const savePets = (pets: Pet[]) => {
  localStorage.setItem('pets', JSON.stringify(pets));
};

export const loadPets = (): Pet[] => {
  const data = localStorage.getItem('pets');
  return data ? JSON.parse(data) : [];
};

export const saveHealthRecords = (records: HealthRecord[]) => {
  localStorage.setItem('healthRecords', JSON.stringify(records));
};

export const loadHealthRecords = (): HealthRecord[] => {
  const data = localStorage.getItem('healthRecords');
  return data ? JSON.parse(data) : [];
};

export const saveNutritionLogs = (logs: NutritionLogEntry[]) => {
  localStorage.setItem('nutritionLogs', JSON.stringify(logs));
};

export const loadNutritionLogs = (): NutritionLogEntry[] => {
  const data = localStorage.getItem('nutritionLogs');
  return data ? JSON.parse(data) : [];
};

export const saveWalkEntries = (entries: WalkEntry[]) => {
  localStorage.setItem('walkEntries', JSON.stringify(entries));
};

export const loadWalkEntries = (): WalkEntry[] => {
  const data = localStorage.getItem('walkEntries');
  return data ? JSON.parse(data) : [];
};

export const saveAppointments = (appointments: Appointment[]) => {
  localStorage.setItem('appointments', JSON.stringify(appointments));
};

export const loadAppointments = (): Appointment[] => {
  const data = localStorage.getItem('appointments');
  return data ? JSON.parse(data) : [];
};

export const saveDailyRoutines = (routines: DailyRoutine[]) => {
  localStorage.setItem('dailyRoutines', JSON.stringify(routines));
};

export const loadDailyRoutines = (): DailyRoutine[] => {
  const data = localStorage.getItem('dailyRoutines');
  return data ? JSON.parse(data) : [];
};
