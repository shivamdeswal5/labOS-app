import type { CreateDoctorRequest } from '../create-doctor/create-doctor.interface';

export interface UpdateDoctorRequest extends CreateDoctorRequest {
  id: string;
}
