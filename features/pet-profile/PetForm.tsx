import React, { useState, useEffect } from 'react';
import { Pet, Species, Sex, ActivityLevel, BodyCondition } from '../../types';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';
import {
  DEFAULT_SPECIES_OPTIONS,
  DEFAULT_SEX_OPTIONS,
  DEFAULT_ACTIVITY_LEVEL_OPTIONS,
  DEFAULT_BODY_CONDITION_OPTIONS,
  DEFAULT_PROFILE_IMAGE_URL,
  DEFAULT_DOG_BREEDS_OPTIONS,
  DEFAULT_CAT_BREEDS_OPTIONS,
} from '../../constants';

interface PetFormProps {
  pet?: Pet;
  onSubmit: (pet: Pet) => void;
  onCancel: () => void;
}

const PetForm: React.FC<PetFormProps> = ({ pet, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Pet>({
    id: pet?.id || '',
    name: pet?.name || '',
    species: pet?.species || Species.DOG,
    breed: pet?.breed || '',
    age: pet?.age || 0,
    weight: pet?.weight || 0,
    sex: pet?.sex || Sex.UNKNOWN,
    isSterilized: pet?.isSterilized || false,
    activityLevel: pet?.activityLevel || ActivityLevel.MODERATE,
    bodyCondition: pet?.bodyCondition || BodyCondition.IDEAL,
    healthStatus: pet?.healthStatus || 'Saludable',
    profileImageUrl: pet?.profileImageUrl || DEFAULT_PROFILE_IMAGE_URL,
  });

  const [selectedBreedOption, setSelectedBreedOption] = useState<string>('');
  const [customBreedText, setCustomBreedText] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (pet) {
      setFormData(pet);
      // Determine selectedBreedOption and customBreedText from existing pet data
      const currentBreeds = getBreedOptionsForSpecies(pet.species).map(opt => opt.value);
      if (currentBreeds.includes(pet.breed)) {
        setSelectedBreedOption(pet.breed);
        setCustomBreedText('');
      } else {
        setSelectedBreedOption('Otro / Mezcla');
        setCustomBreedText(pet.breed);
      }
    } else {
      // For new pet, set initial selections
      setSelectedBreedOption(getBreedOptionsForSpecies(formData.species)[0]?.value || '');
      setCustomBreedText('');
    }
  }, [pet, formData.species]);

  const getBreedOptionsForSpecies = (species: Species) => {
    switch (species) {
      case Species.DOG:
        return DEFAULT_DOG_BREEDS_OPTIONS;
      case Species.CAT:
        return DEFAULT_CAT_BREEDS_OPTIONS;
      case Species.OTHER:
        // For 'Other' species, just provide the 'Otro / Mezcla' option
        return [{ value: 'Otro / Mezcla', label: 'Otro / Mezcla' }];
      default:
        return [];
    }
  };

  const currentBreedOptions = getBreedOptionsForSpecies(formData.species);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value, type } = e.target;
    const isChecked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [id]: type === 'checkbox' ? isChecked : value,
    }));
    setErrors((prev) => ({ ...prev, [id]: '' })); // Clear error on change

    if (id === 'species') {
      // Reset breed related fields when species changes
      setSelectedBreedOption(getBreedOptionsForSpecies(value as Species)[0]?.value || '');
      setCustomBreedText('');
      setFormData((prev) => ({
        ...prev,
        breed: getBreedOptionsForSpecies(value as Species)[0]?.value || '',
        species: value as Species,
      }));
    } else if (id === 'breedSelector') {
      setSelectedBreedOption(value);
      if (value === 'Otro / Mezcla') {
        setCustomBreedText(''); // Clear custom text when selecting "Otro / Mezcla" dropdown
        setFormData((prev) => ({ ...prev, breed: '' })); // Temporarily clear breed
      } else {
        setFormData((prev) => ({ ...prev, breed: value }));
        setCustomBreedText('');
      }
    } else if (id === 'customBreedInput') {
      setCustomBreedText(value);
      setFormData((prev) => ({ ...prev, breed: value }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'El nombre es requerido.';
    if (selectedBreedOption === 'Otro / Mezcla' && !customBreedText.trim()) {
      newErrors.breed = 'La raza es requerida. Por favor, especifica la mezcla o raza.';
    } else if (selectedBreedOption !== 'Otro / Mezcla' && !selectedBreedOption.trim()) {
      newErrors.breed = 'La raza es requerida.';
    } else if (!formData.breed.trim()) { // Fallback check for formData.breed
      newErrors.breed = 'La raza es requerida.';
    }
    if (formData.age <= 0) newErrors.age = 'La edad debe ser mayor a 0.';
    if (formData.weight <= 0) newErrors.weight = 'El peso debe ser mayor a 0.';
    return newErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Ensure the final breed value is correctly set before submission
    const finalFormData = { ...formData };
    if (selectedBreedOption === 'Otro / Mezcla') {
      finalFormData.breed = customBreedText;
    } else {
      finalFormData.breed = selectedBreedOption;
    }

    onSubmit(finalFormData);
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-4">
      <Input
        id="name"
        label="Nombre"
        type="text"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        required
      />
      <Select
        id="species"
        label="Especie"
        options={DEFAULT_SPECIES_OPTIONS}
        value={formData.species}
        onChange={handleChange}
      />
      
      <Select
        id="breedSelector"
        label="Raza"
        options={currentBreedOptions}
        value={selectedBreedOption}
        onChange={handleChange}
        error={errors.breed}
        required
      />
      {selectedBreedOption === 'Otro / Mezcla' && (
        <Input
          id="customBreedInput"
          label="Especifica la Raza o Mezcla"
          type="text"
          value={customBreedText}
          onChange={handleChange}
          error={errors.breed} // Use the same error for breed field
          required
        />
      )}

      <Input
        id="age"
        label="Edad (años)"
        type="number"
        value={formData.age}
        onChange={handleChange}
        error={errors.age}
        min="0"
        required
      />
      <Input
        id="weight"
        label="Peso (kg)"
        type="number"
        step="0.1"
        value={formData.weight}
        onChange={handleChange}
        error={errors.weight}
        min="0"
        required
      />
      <Select
        id="sex"
        label="Sexo"
        options={DEFAULT_SEX_OPTIONS}
        value={formData.sex}
        onChange={handleChange}
      />
      <div className="flex items-center">
        <input
          id="isSterilized"
          type="checkbox"
          checked={formData.isSterilized}
          onChange={handleChange}
          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
        />
        <label htmlFor="isSterilized" className="ml-2 block text-sm text-gray-900">
          Esterilizado/a
        </label>
      </div>
      <Select
        id="activityLevel"
        label="Nivel de Actividad"
        options={DEFAULT_ACTIVITY_LEVEL_OPTIONS}
        value={formData.activityLevel}
        onChange={handleChange}
      />
      <Select
        id="bodyCondition"
        label="Condición Corporal"
        options={DEFAULT_BODY_CONDITION_OPTIONS}
        value={formData.bodyCondition}
        onChange={handleChange}
      />
      <Input
        id="healthStatus"
        label="Estado de Salud General"
        type="text"
        value={formData.healthStatus}
        onChange={handleChange}
      />
      <Input
        id="profileImageUrl"
        label="URL Imagen de Perfil"
        type="text"
        value={formData.profileImageUrl || ''}
        onChange={handleChange}
      />

      <div className="flex justify-end space-x-2 mt-6">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary">
          {pet ? 'Guardar Cambios' : 'Añadir Mascota'}
        </Button>
      </div>
    </form>
  );
};

export default PetForm;