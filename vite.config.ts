import api from './api';
import { ApiResponse, LoginPayload, RegisterPayload, User } from '../types';

interface AuthData {
  token: string;
  user: User;
}

export const authService = {
  login: async (payload: LoginPayload): Promise<AuthData> => {
    const { data } = await api.post<ApiResponse<AuthData>>('/auth/login', payload);
    if (!data.data) throw new Error('No data returned');
    return data.data;
  },

  register: async (payload: RegisterPayload): Promise<AuthData> => {
    const { data } = await api.post<ApiResponse<AuthData>>('/auth/register', payload);
    if (!data.data) throw new Error('No data returned');
    return data.data;
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get<ApiResponse<User>>('/auth/me');
    if (!data.data) throw new Error('No data returned');
    return data.data;
  },
};
