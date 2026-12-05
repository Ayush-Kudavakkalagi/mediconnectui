import { useContext } from 'react';
import { DoctorContext } from '../context/doctorContextInstance';

export const useDoctor = () => {
  const ctx = useContext(DoctorContext);
  if (!ctx) {
    throw new Error('useDoctor must be used within a DoctorProvider');
  }
  return ctx;
};
