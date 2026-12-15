import api from './api';

export const getUserProfile = async () => {
  const { data } = await api.get('/users/profile');
  return data;
};

export const updateUserProfile = async (payload) => {
  const { data } = await api.put('/users/profile', payload);
  return data;
};

export const changeUserPassword = async (payload) => {
  const { data } = await api.put('/users/change-password', payload);
  return data;
};
