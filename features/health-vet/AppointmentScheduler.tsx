import React, { useContext, useState, useMemo } from 'react';
import { PetContext } from '../../App';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import HealthRecordForm from './HealthRecordForm'; // Reuse form for appointments
import { Appointment, HealthRecord } from '../../types';

const AppointmentScheduler: React.FC = () => {
  const petContext = useContext(PetContext);
  const { selectedPet, appointments, addAppointment, updateAppointment, deleteAppointment } = petContext!;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | undefined>(undefined);

  const petId = selectedPet?.id;

  const petAppointments = useMemo(
    () => petId ? appointments.filter((appt) => appt.petId === petId).sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime()) : [],
    [appointments, petId]
  );

  const upcomingAppointments = petAppointments.filter(appt => new Date(`${appt.date}T${appt.time}`) >= new Date());
  const pastAppointments = petAppointments.filter(appt => new Date(`${appt.date}T${appt.time}`) < new Date());

  if (!selectedPet) {
    return (
      <div className="text-center p-6 text-gray-600">
        <h2 className="text-2xl font-semibold mb-4">No hay mascota seleccionada</h2>
        <p>Por favor, selecciona una mascota para gestionar sus citas veterinarias.</p>
      </div>
    );
  }

  const openAddAppointmentModal = () => {
    setEditingAppointment(undefined);
    setIsModalOpen(true);
  };

  const openEditAppointmentModal = (appt: Appointment) => {
    setEditingAppointment(appt);
    setIsModalOpen(true);
  };

  const handleFormSubmit = (record: HealthRecord) => {
    const apptDetails = record.details as Appointment;
    const submittedAppointment: Appointment = {
      id: apptDetails.id,
      petId: record.petId,
      date: record.date,
      time: apptDetails.time,
      reason: apptDetails.reason,
      veterinarian: apptDetails.veterinarian,
      notes: apptDetails.notes,
    };

    if (editingAppointment) {
      updateAppointment(submittedAppointment);
    } else {
      addAppointment(submittedAppointment);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta cita?')) {
      deleteAppointment(id);
    }
  };

  // Convert an Appointment to a HealthRecord for the form
  const appointmentToHealthRecord = (appt: Appointment): HealthRecord => ({
    id: appt.id,
    petId: appt.petId,
    type: 'Appointment',
    date: appt.date,
    description: appt.reason,
    details: appt,
    veterinarian: appt.veterinarian,
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-extrabold text-gray-800 mb-6">Agenda de Citas de {selectedPet.name}</h2>

      <div className="flex justify-end mb-6">
        <Button onClick={openAddAppointmentModal} variant="primary">
          Programar Nueva Cita
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Próximas Citas">
          {upcomingAppointments.length === 0 ? (
            <p className="text-gray-600">No hay citas próximas.</p>
          ) : (
            <ul className="space-y-4">
              {upcomingAppointments.map((appt) => (
                <li key={appt.id} className="border-b pb-2 last:border-b-0 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                  <div className="mb-2 sm:mb-0">
                    <p className="text-sm text-gray-500">{appt.date} a las {appt.time}</p>
                    <p className="text-lg font-semibold text-gray-800">{appt.reason}</p>
                    {appt.veterinarian && <p className="text-gray-700">Veterinario: {appt.veterinarian}</p>}
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="secondary" size="sm" onClick={() => openEditAppointmentModal(appt)}>
                      Editar
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(appt.id)}>
                      Eliminar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Citas Anteriores">
          {pastAppointments.length === 0 ? (
            <p className="text-gray-600">No hay citas anteriores.</p>
          ) : (
            <ul className="space-y-4">
              {pastAppointments.map((appt) => (
                <li key={appt.id} className="border-b pb-2 last:border-b-0 flex flex-col sm:flex-row justify-between items-start sm:items-center opacity-70">
                  <div className="mb-2 sm:mb-0">
                    <p className="text-sm text-gray-500">{appt.date} a las {appt.time}</p>
                    <p className="text-lg font-semibold text-gray-800">{appt.reason}</p>
                    {appt.veterinarian && <p className="text-gray-700">Veterinario: {appt.veterinarian}</p>}
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="secondary" size="sm" onClick={() => openEditAppointmentModal(appt)}>
                      Ver/Editar
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(appt.id)}>
                      Eliminar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingAppointment ? 'Editar Cita' : 'Programar Nueva Cita'}>
        <HealthRecordForm
          petId={selectedPet.id}
          record={editingAppointment ? appointmentToHealthRecord(editingAppointment) : undefined}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default AppointmentScheduler;