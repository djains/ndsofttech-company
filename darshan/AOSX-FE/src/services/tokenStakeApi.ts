import axios from "axios";
import { getApiBaseUrl } from "../config/api";

const API = `${getApiBaseUrl()}/token-stakes`;

export const fetchTokenStakeOptions = () =>
  axios.get(`${API}/options`).then((r) => r.data);

export const createTokenStake = (data: any) => 
  axios.post(API, data).then((r) => r.data);

export const fetchUserTokenStakes = (walletId: string) =>
  axios.get(`${API}/user/${walletId}`).then((r) => r.data);

export const claimTokenStake = (id: string) =>
  axios.post(`${API}/${id}/claim`).then((r) => r.data);

export const unstakeTokens = (id: string) =>
  axios.post(`${API}/${id}/unstake`).then((r) => r.data);
