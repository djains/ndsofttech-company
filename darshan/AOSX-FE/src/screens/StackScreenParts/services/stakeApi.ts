import axios from "axios";
import { getApiBaseUrl } from "../../../config/api";

const API = `${getApiBaseUrl()}/stakes`;

export const fetchStakeOptions = () =>
  axios.get(`${API}/options`).then((r) => r.data);

export const createStake = (data: any) => {
  console.log('📡 [API] Calling URL:', API);
  console.log('📡 [API] Full URL:', `${API}`);
  console.log('📡 [API] Data being sent:', JSON.stringify(data, null, 2));
  
  return axios.post(API, data, {
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  })
    .then((r) => r.data)
    .catch((error) => {
      console.error('❌ [API] Error response:', error.response?.data);
      console.error('❌ [API] Error status:', error.response?.status);
      console.error('❌ [API] Error headers:', error.response?.headers);
      console.error('❌ [API] Request config:', error.config);
      throw error;
    });
};

export const fetchUserStakes = (walletId: string) =>
  axios.get(`${API}/user/${walletId}`).then((r) => r.data);

export const claimStake = (id: string) =>
  axios.post(`${API}/${id}/claim`).then((r) => r.data);

export const unstake = (id: string) =>
  axios.post(`${API}/${id}/unstake`).then((r) => r.data);
