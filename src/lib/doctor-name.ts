/** "Dr. Rao, MBBS, MD" is spoken of as "Dr. Rao". */
export const shortDoctorName = (name: string): string => name.split(',')[0].trim();
