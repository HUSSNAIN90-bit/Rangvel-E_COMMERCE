import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

export const loginApi = async (email: string, password: string) => {
  return axios.post(`${API_URL}/login`, { email, password }, { withCredentials: true });
};

export const signupApi = async (name: string, email: string, password: string) => {
  return axios.post(`${API_URL}/signup`, { name, email, password }, { withCredentials: true });
};

export const logoutApi = async () => {
  return axios.post(`${API_URL}/logout`, {}, { withCredentials: true });
};

export const profileApi = async () => {
  return axios.get(`${API_URL}/profile`, { withCredentials: true });
};

export const updateProfileApi = async (data: FormData | { name?: string; address?: string; city?: string; postalCode?: string; mobileNumber?: string | number }) => {
  const isFormData = data instanceof FormData;
  return axios.put(`${API_URL}/profile`, data, { 
    withCredentials: true,
    headers: isFormData ? {
      'Content-Type': 'multipart/form-data',
    } : {
      'Content-Type': 'application/json',
    }
  });
};

export const verifyEmailApi = async (token: string) => {
  return axios.get(`${API_URL}/verify-email?token=${token}`, { withCredentials: true });
};

export const changePasswordApi = async (currentPassword: string, newPassword: string) => {
  return axios.put(`${API_URL}/change-password`, { currentPassword, newPassword }, { withCredentials: true });
};
