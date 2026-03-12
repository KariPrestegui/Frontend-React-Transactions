import { useEffect, useState } from 'react';
import { fetchTransactions, Transaction } from '../services/api';

interface TransactionListProps {
    refreshKey: number;
    updatedIds: Record<string, string>;
}


export default function TransactionList({ refreshKey, updatedIds }: TransactionListProps) {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);

        fetchTransactions()
            .then((data) => {
                if (!cancelled) setTransactions(data);
            })
            .catch((err) => console.error('Failed to fetch transactions:', err))
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => { cancelled = true; };
    }, [refreshKey]);


    useEffect(() => {
        if (!updatedIds || Object.keys(updatedIds).length === 0) return;

        setTransactions((prev) =>
            prev.map((tx) => {
                const newStatus = updatedIds[tx.id];
                return newStatus ? { ...tx, status: newStatus } : tx;
            }),
        );
    }, [updatedIds]);

    const formatDate = (iso: string): string => {
        const d = new Date(iso);
        return d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatAmount = (amount: number): string =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

    if (loading) {
        return (
            <div className="card">
                <h2 className="card-title"> Transactions</h2>
                <div className="empty-state">
                    <div className="spinner" style={{ margin: '0 auto' }} />
                    <p style={{ marginTop: '1rem' }}>Loading…</p>
                </div>
            </div>
        );
    }

    return (
        <div className="card">
            <h2 className="card-title">
                 Transactions
                <span style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {transactions.length} total
                </span>
            </h2>

            {transactions.length === 0 ? (
                <div className="empty-state">
                    <p>No transactions yet. Create one to get started!</p>
                </div>
            ) : (
                <div className="transaction-list">
                    {transactions.map((tx) => (
                        <div
                            key={tx.id}
                            className={`transaction-item ${updatedIds?.[tx.id] ? 'updated' : ''}`}
                        >
                            <div className="tx-info">
                                <span className="tx-type">{tx.type}</span>
                                <div className="tx-meta">
                                    <span> {tx.user_id}</span>
                                    <span> {formatDate(tx.created_at)}</span>
                                </div>
                            </div>
                            <div className="tx-right">
                                <span className={`tx-amount ${tx.type === 'withdrawal' ? 'withdrawal' : 'deposit'}`}>
                                    {tx.type === 'withdrawal' ? '-' : '+'}{formatAmount(tx.amount)}
                                </span>
                                <span className={`status-badge ${tx.status}`}>
                                    <span className="status-dot" />
                                    {tx.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
