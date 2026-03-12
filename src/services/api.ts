
import axios, { AxiosError } from 'axios';
import { getToken, removeToken } from './auth';

const API_BASE_URL: string = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export interface TransactionPayload {
    user_id: string;
    amount: number;
    type: string;
}

export interface Transaction {
    id: string;
    user_id: string;
    amount: number;
    type: string;
    status: string;
    created_at: string;
}

export interface AsyncTransactionResult {
    task_id: string;
    [key: string]: unknown;
}

export interface SummarizeResult {
    summary: string;
    [key: string]: unknown;
}

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 15_000,
});


//Interceptor 
api.interceptors.request.use(
    (config) => {
        const token = getToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

//Interceptor - Handle response errors & 401
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<{ detail?: string }>) => {
        if (error.response?.status === 401) {
            removeToken();
            window.location.reload();
        }
        const message =
            error.response?.data?.detail || error.message || 'Unknown error';
        console.error('[API Error]', message);
        return Promise.reject(error);
    },
);


export const createTransaction = (data: TransactionPayload): Promise<Transaction> =>
    api.post('/transactions/create', data).then((r) => r.data);

export const createAsyncTransaction = (data: TransactionPayload): Promise<AsyncTransactionResult> =>
    api.post('/transactions/async-process', data).then((r) => r.data);

export const fetchTransactions = (): Promise<Transaction[]> =>
    api.get('/transactions/').then((r) => r.data);


// AI Assistant endpoint
export const summarizeText = (text: string): Promise<SummarizeResult> =>
    api.post('/assistant/summarize', { text }).then((r) => r.data);

export default api;
