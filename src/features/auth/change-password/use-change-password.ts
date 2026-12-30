'use client';

import { useMutation } from '@tanstack/react-query';
import { changePassword } from './change-password.service';

export const useChangePassword = () => useMutation({ mutationFn: changePassword });
