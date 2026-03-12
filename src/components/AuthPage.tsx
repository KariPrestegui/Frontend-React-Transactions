import { useState, ChangeEvent, FormEvent } from 'react';
import { loginUser, registerUser, saveToken } from '../services/auth';
import toast from 'react-hot-toast';

interface AuthPageProps {
    onAuthenticated: () => void;
}

export default function AuthPage({ onAuthenticated }: AuthPageProps) {
    const [isLogin, setIsLogin] = useState<boolean>(true);
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
        e.preventDefault();

        if (!email || !password) {
            toast.error('Please fill in all fields');
            return;
        }

        if (!isLogin && password.length < 8) {
            toast.error('Password must be at least 8 characters');
            return;
        }

        setLoading(true);
        try {
            if (isLogin) {
                const data = await loginUser(email, password);
                saveToken(data.access_token);
                toast.success('Welcome back!');
                onAuthenticated();
            } else {
                await registerUser({ email, password });
                toast.success('Account created! Logging in…');
                const data = await loginUser(email, password);
                saveToken(data.access_token);
                onAuthenticated();
            }
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { detail?: string }; status?: number }; message?: string };
            const detail = axiosErr.response?.data?.detail || axiosErr.message || 'Something went wrong';
            toast.error(detail);
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsLogin((prev) => !prev);
        setEmail('');
        setPassword('');
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h1 className="auth-title">Transaction Dashboard</h1>
                    <p className="auth-subtitle">
                        {isLogin ? 'Sign in to your account' : 'Create a new account'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label className="form-label" htmlFor="email">Email</label>
                        <input
                            id="email"
                            className="form-input"
                            type="email"
                            placeholder="user@example.com"
                            value={email}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                            disabled={loading}
                            autoComplete="email"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="password">Password</label>
                        <input
                            id="password"
                            className="form-input"
                            type="password"
                            placeholder={isLogin ? '••••••••' : 'Min. 8 characters'}
                            value={password}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                            disabled={loading}
                            autoComplete={isLogin ? 'current-password' : 'new-password'}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary auth-btn"
                        disabled={loading}
                    >
                        {loading ? <span className="spinner" /> : null}
                        {isLogin ? 'Sign In' : 'Create Account'}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>
                        {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                        <button
                            type="button"
                            className="auth-toggle"
                            onClick={toggleMode}
                            disabled={loading}
                        >
                            {isLogin ? 'Sign Up' : 'Sign In'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}
