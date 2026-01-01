import { Species, Sex, ActivityLevel, BodyCondition, RiskZone } from './types';

export const DEFAULT_SPECIES_OPTIONS = [
  { value: Species.DOG, label: 'Perro' },
  { value: Species.CAT, label: 'Gato' },
  { value: Species.OTHER, label: 'Otro' },
];

export const DEFAULT_SEX_OPTIONS = [
  { value: Sex.MALE, label: 'Macho' },
  { value: Sex.FEMALE, label: 'Hembra' },
  { value: Sex.UNKNOWN, label: 'Desconocido' },
];

export const DEFAULT_ACTIVITY_LEVEL_OPTIONS = [
  { value: ActivityLevel.LOW, label: 'Bajo' },
  { value: ActivityLevel.MODERATE, label: 'Moderado' },
  { value: ActivityLevel.HIGH, label: 'Alto' },
];

export const DEFAULT_BODY_CONDITION_OPTIONS = [
  { value: BodyCondition.UNDERWEIGHT, label: 'Bajo peso' },
  { value: BodyCondition.IDEAL, label: 'Ideal' },
  { value: BodyCondition.OVERWEIGHT, label: 'Sobrepeso' },
  { value: BodyCondition.OBESE, label: 'Obeso' },
];

export const DEFAULT_PROFILE_IMAGE_URL = 'https://picsum.photos/100/100';

export const DEFAULT_DOG_BREEDS_OPTIONS = [
  { value: 'Golden Retriever', label: 'Golden Retriever' },
  { value: 'Labrador Retriever', label: 'Labrador Retriever' },
  { value: 'Pastor Alemán', label: 'Pastor Alemán' },
  { value: 'Bulldog Francés', label: 'Bulldog Francés' },
  { value: 'Poodle', label: 'Poodle' },
  { value: 'Chihuahua', label: 'Chihuahua' },
  { value: 'Beagle', label: 'Beagle' },
  { value: 'Rottweiler', label: 'Rottweiler' },
  { value: 'Husky Siberiano', label: 'Husky Siberiano' },
  { value: 'Boxer', label: 'Boxer' },
  { value: 'Dachshund', label: 'Dachshund' },
  { value: 'Yorkshire Terrier', label: 'Yorkshire Terrier' },
  { value: 'Shih Tzu', label: 'Shih Tzu' },
  { value: 'Pug', label: 'Pug' },
  { value: 'Border Collie', label: 'Border Collie' },
  { value: 'Dóberman', label: 'Dóberman' },
  { value: 'Bichón Frisé', label: 'Bichón Frisé' },
  { value: 'Gran Danés', label: 'Gran Danés' },
  { value: 'Galgo', label: 'Galgo' },
  { value: 'Otro / Mezcla', label: 'Otro / Mezcla' },
];

export const DEFAULT_CAT_BREEDS_OPTIONS = [
  { value: 'Común Europeo', label: 'Común Europeo' },
  { value: 'Siamés', label: 'Siamés' },
  { value: 'Persa', label: 'Persa' },
  { value: 'Maine Coon', label: 'Maine Coon' },
  { value: 'Ragdoll', label: 'Ragdoll' },
  { value: 'Bengala', label: 'Bengala' },
  { value: 'Esfinge (Sphynx)', label: 'Esfinge (Sphynx)' },
  { value: 'British Shorthair', label: 'British Shorthair' },
  { value: 'Abisinio', label: 'Abisinio' },
  { value: 'Bosque de Noruega', label: 'Bosque de Noruega' },
  { value: 'Otro / Mezcla', label: 'Otro / Mezcla' },
];


export const MOCK_RISK_ZONES: RiskZone[] = [
  {
    id: 'zone-1',
    name: 'Parque Central',
    center: { latitude: 34.0522, longitude: -118.2437 }, // Example coordinates
    radiusKm: 1.5,
    riskType: 'Garrapatas',
    seasonalInfo: 'Primavera-Verano',
    recommendations: ['Revisar al regresar del paseo', 'Usar antiparasitario externo'],
  },
  {
    id: 'zone-2',
    name: 'Sendero del Río',
    center: { latitude: 34.0722, longitude: -118.2537 },
    radiusKm: 2.0,
    riskType: 'Leishmaniosis',
    seasonalInfo: 'Todo el año',
    recommendations: ['Vacunación anual', 'Evitar paseos al amanecer/anochecer'],
  },
  {
    id: 'zone-3',
    name: 'Área del Lago',
    center: { latitude: 34.0422, longitude: -118.2337 },
    radiusKm: 1.0,
    riskType: 'Pulgas',
    seasonalInfo: 'Verano',
    recommendations: ['Tratamiento regular contra pulgas'],
  },
];