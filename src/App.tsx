import { useState, useEffect, useCallback } from 'react';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import AuthPage from './components/AuthPage';
import { connectWebSocket, WsMessage } from './services/websocket';
import { isAuthenticated, logout } from './services/auth';

export default function App() {
    const [authed, setAuthed] = useState<boolean>(isAuthenticated());
    const [refreshKey, setRefreshKey] = useState<number>(0);
    const [updatedIds, setUpdatedIds] = useState<Record<string, string>>({});
    const [wsStatus, setWsStatus] = useState<string>('disconnected');

    const handleCreated = useCallback(() => {
        setRefreshKey((k) => k + 1);
    }, []);

    const handleAuthenticated = useCallback(() => {
        setAuthed(true);
    }, []);

    const handleLogout = useCallback(() => {
        logout();
        setAuthed(false);
        toast.success('Signed out');
    }, []);


    
    useEffect(() => {
        if (!authed) return;

        const ws = connectWebSocket(
            (message: WsMessage) => {
                if (message.event === 'transaction_update') {
                    const { transaction_id, status } = message;

                    // Update local state
                    setUpdatedIds((prev) => ({ ...prev, [transaction_id]: status }));

                    // Refresh list
                    setRefreshKey((k) => k + 1);

                    // Visual toast notification
                    if (status === 'processed') {
                        toast.success(
                            `Transaction ${transaction_id.slice(0, 8)}… processed ✓`,
                            { duration: 5000, icon: '🎉' },
                        );
                    } else if (status === 'failed') {
                        toast.error(
                            `Transaction ${transaction_id.slice(0, 8)}… failed ✗`,
                            { duration: 5000, icon: '⚠️' },
                        );
                    }
                }
            },
            (status: string) => setWsStatus(status),
        );

        return () => ws.close();
    }, [authed]);

    return (
        <>
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: '#1a1a2e',
                        color: '#e0e0ff',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '12px',
                        fontSize: '0.9rem',
                        fontFamily: 'Inter, sans-serif',
                    },
                }}
            />

            {!authed ? (
                <AuthPage onAuthenticated={handleAuthenticated} />
            ) : (
                <div className="app">
                    <header className="app-header">
                        <h1>Transactions</h1>
                        <div className="app-header-row">
                            <div className={`connection-badge ${wsStatus}`}>
                                <span className="connection-dot" />
                                WebSocket {wsStatus}
                            </div>
                            <button className="btn btn-logout" onClick={handleLogout}>
                                Sign Out
                            </button>
                        </div>
                    </header>

                    <div className="app-grid">
                        <TransactionForm onCreated={handleCreated} />
                        <TransactionList refreshKey={refreshKey} updatedIds={updatedIds} />
                    </div>
                </div>
            )}
        </>
    );
}
