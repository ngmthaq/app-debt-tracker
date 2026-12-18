import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { Transaction, TransactionInput } from './types';

const MAX_BATCH_OPS = 450;

const transactionsRef = (uid: string) => collection(db, 'users', uid, 'transactions');

// Firestore rejects `undefined` fields, so an empty note is left out.
const withNote = (input: TransactionInput) => {
  const { note, ...rest } = input;
  return note ? { ...rest, note } : rest;
};

/**
 * Listens to a user's transactions live. `onData` gets the full list on every change,
 * including changes made on other tabs or devices.
 */
export function subscribeTransactions(
  uid: string,
  onData: (rows: Transaction[]) => void,
  onError: (e: Error) => void
): Unsubscribe {
  return onSnapshot(
    transactionsRef(uid),
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: data.name,
            amount: data.amount,
            note: data.note,
            type: data.type,
            createdAt: data.createdAt,
          } as Transaction;
        })
      );
    },
    onError
  );
}

/** Adds one transaction with a client-made ID. The promise resolves once the server confirms. */
export function createTransaction(uid: string, input: TransactionInput): Promise<void> {
  return setDoc(doc(transactionsRef(uid)), {
    ...withNote(input),
    createdAt: new Date().toISOString(),
  });
}

/** Updates name, amount, note and type of one transaction. `createdAt` is kept. */
export function updateTransaction(uid: string, id: string, input: TransactionInput): Promise<void> {
  const { name, amount, type, note } = input;
  return updateDoc(doc(db, 'users', uid, 'transactions', id), {
    name,
    amount,
    type,
    note: note ?? '',
  });
}

/** Deletes one transaction. */
export function deleteTransaction(uid: string, id: string): Promise<void> {
  return deleteDoc(doc(db, 'users', uid, 'transactions', id));
}

/**
 * Deletes the given transactions and adds new ones, in batches of at most 450 operations.
 * New rows get new IDs and a `createdAt` of now.
 */
export async function replaceTransactions(
  uid: string,
  deleteIds: string[],
  newRows: TransactionInput[]
): Promise<void> {
  const createdAt = new Date().toISOString();
  const ops: Array<(batch: ReturnType<typeof writeBatch>) => void> = [
    ...deleteIds.map(
      (id) => (batch: ReturnType<typeof writeBatch>) =>
        batch.delete(doc(db, 'users', uid, 'transactions', id))
    ),
    ...newRows.map(
      (row) => (batch: ReturnType<typeof writeBatch>) =>
        batch.set(doc(transactionsRef(uid)), { ...withNote(row), createdAt })
    ),
  ];

  for (let i = 0; i < ops.length; i += MAX_BATCH_OPS) {
    const batch = writeBatch(db);
    ops.slice(i, i + MAX_BATCH_OPS).forEach((op) => op(batch));
    await batch.commit();
  }
}
