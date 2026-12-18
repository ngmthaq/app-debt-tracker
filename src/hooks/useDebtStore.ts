import { create } from 'zustand';
import { Transaction, TransactionInput, Debtor, DashboardStats } from '../configs/types';
import {
  subscribeTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction as removeTransaction,
  replaceTransactions,
} from '../configs/firestore';

interface DebtTrackerState {
  // Data State
  transactions: Transaction[]; // Live copy of the signed-in user's ledger
  debtors: Debtor[];
  namesList: string[]; // For Auto-complete
  history: Transaction[]; // Transaction history of active debtor
  activeDebtorName: string | null; // Name of currently viewed debtor

  // UX State
  isLoading: boolean;
  isLoadingHistory: boolean;
  error: string | null;
  notification: { message: string; type: 'success' | 'error' | 'info' } | null;

  // Actions
  startSync: (uid: string) => void;
  stopSync: () => void;
  loadHistory: (name: string) => Promise<void>;
  closeHistory: () => void;

  addDebt: (name: string, amount: number, note?: string) => Promise<void>;
  addPayment: (name: string, amount: number, note?: string) => Promise<void>;
  markFullyPaid: (name: string) => Promise<void>;
  editTransaction: (
    id: string,
    name: string,
    amount: number,
    type: 'BORROW' | 'PAYMENT',
    note?: string
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  clearHistory: (name?: string) => Promise<void>;

  clearNotification: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;

  // Derived state computed dynamically
  getStats: () => DashboardStats;
}

const errorMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err));

const matchesName = (t: Transaction, name: string): boolean =>
  t.name.trim().toLowerCase() === name.trim().toLowerCase();

const sortOldestFirst = (txs: Transaction[]): Transaction[] =>
  [...txs].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

// Aggregates a debtors list from a flat transaction ledger
const computeDebtors = (txs: Transaction[]): Debtor[] => {
  const map: Record<
    string,
    { name: string; borrows: number; payments: number; lastUpdated: string }
  > = {};

  txs.forEach((t) => {
    const name = t.name.trim();
    if (!name) return;
    const key = name.toLowerCase();

    if (!map[key]) {
      map[key] = {
        name: name, // Preserve actual casing of first appearance
        borrows: 0,
        payments: 0,
        lastUpdated: t.createdAt,
      };
    }

    if (t.type === 'BORROW') {
      map[key].borrows += t.amount;
    } else if (t.type === 'PAYMENT') {
      map[key].payments += t.amount;
    }

    if (new Date(t.createdAt) > new Date(map[key].lastUpdated)) {
      map[key].lastUpdated = t.createdAt;
    }
  });

  return Object.values(map).map((d) => {
    const balance = Number((d.borrows - d.payments).toFixed(2));
    return {
      name: d.name,
      balance,
      lastUpdated: d.lastUpdated,
      status: balance > 0 ? 'UNPAID' : 'PAID',
    };
  });
};

// Replaces the rows of one person (or everyone) with a single row carrying
// their balance. A zero balance still leaves a row so the name stays listed.
const collapseHistory = (
  txs: Transaction[],
  name?: string
): { deleteIds: string[]; newRows: TransactionInput[]; cleared: number } => {
  const target = name?.trim().toLowerCase();
  const people = new Map<string, { name: string; borrows: number; payments: number }>();
  const deleteIds: string[] = [];

  txs.forEach((t) => {
    const trimmed = t.name.trim();
    const key = trimmed.toLowerCase();
    if (!key || (target && key !== target)) return;
    deleteIds.push(t.id);
    const person = people.get(key) ?? { name: trimmed, borrows: 0, payments: 0 };
    if (t.type === 'BORROW') person.borrows += t.amount;
    else if (t.type === 'PAYMENT') person.payments += t.amount;
    people.set(key, person);
  });

  const newRows: TransactionInput[] = [...people.values()].map((p) => {
    const balance = Number((p.borrows - p.payments).toFixed(2));
    return {
      name: p.name,
      amount: Math.abs(balance),
      note: balance === 0 ? 'History cleared' : 'Balance carried over',
      type: balance < 0 ? 'PAYMENT' : 'BORROW',
    };
  });

  return { deleteIds, newRows, cleared: people.size };
};

export const useDebtStore = create<DebtTrackerState>((set, get) => {
  let unsubscribe: (() => void) | null = null;
  let currentUid: string | null = null;

  // Starts a write without waiting for the server: offline the promise would hang,
  // and the live listener already shows the change.
  const fireWrite = (write: Promise<void>) => {
    write.catch((err) => get().showToast(`Could not save: ${errorMessage(err)}`, 'error'));
  };

  const requireUid = (): string => {
    if (!currentUid) throw new Error('You are signed out');
    return currentUid;
  };

  return {
    transactions: [],
    debtors: [],
    namesList: [],
    history: [],
    activeDebtorName: null,
    isLoading: false,
    isLoadingHistory: false,
    error: null,
    notification: null,

    startSync: (uid: string) => {
      unsubscribe?.();
      currentUid = uid;
      set({ isLoading: true, error: null });

      unsubscribe = subscribeTransactions(
        uid,
        (rows) => {
          const { activeDebtorName } = get();
          set({
            transactions: rows,
            debtors: computeDebtors(rows),
            namesList: Array.from(new Set(rows.map((t) => t.name.trim()))).filter(Boolean),
            isLoading: false,
            ...(activeDebtorName
              ? { history: sortOldestFirst(rows.filter((t) => matchesName(t, activeDebtorName))) }
              : {}),
          });
        },
        (err) => {
          set({ error: err.message, isLoading: false });
          get().showToast(`Could not load your data: ${err.message}`, 'error');
        }
      );
    },

    stopSync: () => {
      unsubscribe?.();
      unsubscribe = null;
      currentUid = null;
      set({
        transactions: [],
        debtors: [],
        namesList: [],
        history: [],
        activeDebtorName: null,
        error: null,
      });
    },

    loadHistory: async (nameToLoad: string) => {
      set({
        activeDebtorName: nameToLoad,
        isLoadingHistory: false,
        history: sortOldestFirst(get().transactions.filter((t) => matchesName(t, nameToLoad))),
      });
    },

    closeHistory: () => {
      set({ activeDebtorName: null, history: [] });
    },

    addDebt: async (name: string, amount: number, note?: string) => {
      if (!name.trim()) throw new Error('Person name is required');
      if (amount <= 0) throw new Error('Amount must be a positive number');

      fireWrite(
        createTransaction(requireUid(), {
          name: name.trim(),
          amount,
          note: note || '',
          type: 'BORROW',
        })
      );
      get().showToast(
        `Recorded Borrows of ${amount.toLocaleString('vi-VN')} ₫ to ${name}`,
        'success'
      );
    },

    addPayment: async (name: string, amount: number, note?: string) => {
      if (!name.trim()) throw new Error('Person name is required');
      if (amount <= 0) throw new Error('Amount must be positive');

      fireWrite(
        createTransaction(requireUid(), {
          name: name.trim(),
          amount,
          note: note || '',
          type: 'PAYMENT',
        })
      );
      get().showToast(
        `Recorded Payment of ${amount.toLocaleString('vi-VN')} ₫ from ${name}`,
        'success'
      );
    },

    markFullyPaid: async (name: string) => {
      const debtor = get().debtors.find((d) => d.name.toLowerCase() === name.toLowerCase());
      if (!debtor || debtor.balance <= 0) {
        get().showToast(`${name} has no outstanding balance to pay.`, 'info');
        return;
      }

      const balanceToPay = debtor.balance;
      get().showToast(
        `Paying off outstanding balance of ${balanceToPay.toLocaleString('vi-VN')} ₫...`,
        'info'
      );

      await get().addPayment(name, balanceToPay);
    },

    editTransaction: async (
      id: string,
      name: string,
      amount: number,
      type: 'BORROW' | 'PAYMENT',
      note?: string
    ) => {
      if (!name.trim()) throw new Error('Name cannot be empty');
      if (amount <= 0) throw new Error('Amount must be positive');

      fireWrite(
        updateTransaction(requireUid(), id, {
          name: name.trim(),
          amount,
          note: note || '',
          type,
        })
      );
      get().showToast('Transaction updated', 'success');
    },

    deleteTransaction: async (id: string) => {
      fireWrite(removeTransaction(requireUid(), id));
      get().showToast('Transaction deleted', 'success');
    },

    clearHistory: async (name?: string) => {
      const { deleteIds, newRows, cleared } = collapseHistory(get().transactions, name);
      if (cleared === 0) {
        get().showToast('No records to clear', 'info');
        return;
      }

      fireWrite(replaceTransactions(requireUid(), deleteIds, newRows));
      get().showToast(
        name
          ? `Cleared history for ${name}. Balance kept.`
          : `Cleared history for ${cleared} ${cleared === 1 ? 'person' : 'people'}. Balances kept.`,
        'success'
      );
    },

    showToast: (message: string, type: 'success' | 'error' | 'info') => {
      set({ notification: { message, type } });
    },

    clearNotification: () => {
      set({ notification: null });
    },

    getStats: () => {
      const { debtors } = get();

      let totalOutstandingAmount = 0;
      let unpaidDebtors = 0;
      let fullyPaidDebtors = 0;

      debtors.forEach((d) => {
        if (d.balance > 0) {
          totalOutstandingAmount += d.balance;
          unpaidDebtors++;
        } else if (d.balance === 0) {
          // Debt exists previously but is now fully paid off
          fullyPaidDebtors++;
        }
      });

      return {
        totalOutstandingAmount: Number(totalOutstandingAmount.toFixed(2)),
        totalDebtors: debtors.length,
        unpaidDebtors,
        fullyPaidDebtors,
      };
    },
  };
});
