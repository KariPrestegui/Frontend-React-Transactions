import { useState, ChangeEvent } from 'react';
import { createTransaction, createAsyncTransaction } from '../services/api';
import toast from 'react-hot-toast';

interface TransactionFormProps {
    onCreated?: () => void;
}

interface FormState {
    user_id: string;
    amount: string;
    type: string;
}


export default function TransactionForm({ onCreated }: TransactionFormProps) {
    const [form, setForm] = useState<FormState>({ user_id: '', amount: '', type: 'deposit' });
    const [loading, setLoading] = useState<boolean>(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (isAsync: boolean = false): Promise<void> => {
        if (!form.user_id || !form.amount) {
            toast.error('Please fill in all fields');
            return;
        }

        const payload = {
            user_id: form.user_id,
            amount: parseFloat(form.amount),
            type: form.type,
        };

        setLoading(true);
        try {
            if (isAsync) {
                const result = await createAsyncTransaction(payload);
                toast.success(`Queued: ${result.task_id.slice(0, 8)}…`, {
                    duration: 4000,
                });
            } else {
                await createTransaction(payload);
                toast.success('Transaction created!');
            }
            onCreated?.();
            setForm({ user_id: '', amount: '', type: 'deposit' });
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { detail?: string } }; message?: string };
            const detail = axiosErr.response?.data?.detail || axiosErr.message;
            toast.error(`Error: ${detail}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <h2 className="card-title">
                New Transaction
            </h2>

            <div className="form-group">
                <label className="form-label" htmlFor="user_id">User ID</label>
                <input
                    id="user_id"
                    className="form-input"
                    name="user_id"
                    placeholder="e.g. user-123"
                    value={form.user_id}
                    onChange={handleChange}
                    disabled={loading}
                />
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="amount">Amount</label>
                <input
                    id="amount"
                    className="form-input"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={form.amount}
                    onChange={handleChange}
                    disabled={loading}
                />
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="type">Type</label>
                <select
                    id="type"
                    className="form-select"
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    disabled={loading}
                >
                    <option value="deposit">Deposit</option>
                    <option value="withdrawal">Withdrawal</option>
                    <option value="transfer">Transfer</option>
                    <option value="payment">Payment</option>
                </select>
            </div>

            <div className="btn-row">
                <button
                    className="btn btn-secondary"
                    onClick={() => handleSubmit(true)}
                    disabled={loading}
                >
                    {loading ? <span className="spinner" /> : ''}
                    Create
                </button>
            </div>
        </div>
    );
}
