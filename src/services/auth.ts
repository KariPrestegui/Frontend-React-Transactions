import api from './api';

const TOKEN_KEY = 'access_token';

export interface RegisterPayload {
    email: string;
    password: string;
}

export interface RegisterResponse {
    id: string;
    email: string;
    is_active: boolean;
}

export interface LoginResponse {
    access_token: string;
    token_type: string;
}


export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
    localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
    return !!getToken();
}


export async function registerUser(payload: RegisterPayload): Promise<RegisterResponse> {
    const response = await api.post<RegisterResponse>(
        '/auth/register',
        payload,
    );
    return response.data;
}

export async function loginUser(email: string, password: string): Promise<LoginResponse> {
    const params = new URLSearchParams();
    params.append('username', email);
    params.append('password', password);

    const response = await api.post<LoginResponse>(
        '/auth/login',
        params,
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
    );
    return response.data;
}

export function logout(): void {
    removeToken();
}
