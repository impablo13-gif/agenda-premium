import { useEffect, useState } from "react"
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from "firebase/firestore"
import { db } from "../lib/firebase"
import { useAuth } from "../lib/auth"
import { todayKey } from "../lib/date"
import type { Account, PendingReceivable, Transaction } from "../types"

export type NewAccount = Omit<Account, "id" | "order" | "updatedAt">
export type NewTransaction = Omit<Transaction, "id" | "createdAt" | "pendingReceivableId">
export type NewReceivable = Omit<PendingReceivable, "id" | "order" | "createdAt" | "collectedAmount" | "status">

export function useFinance() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [receivables, setReceivables] = useState<PendingReceivable[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setAccounts([])
      setTransactions([])
      setReceivables([])
      setLoading(false)
      return
    }
    const accountsQuery = query(collection(db, "users", user.uid, "accounts"), orderBy("order", "asc"))
    const transactionsQuery = query(collection(db, "users", user.uid, "transactions"), orderBy("date", "desc"))
    const receivablesQuery = query(collection(db, "users", user.uid, "pendingReceivables"), orderBy("order", "asc"))

    let loaded = { accounts: false, transactions: false, receivables: false }
    function checkLoaded() {
      if (loaded.accounts && loaded.transactions && loaded.receivables) setLoading(false)
    }

    const unsubAccounts = onSnapshot(accountsQuery, (snap) => {
      setAccounts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Account))
      loaded.accounts = true
      checkLoaded()
    })
    const unsubTransactions = onSnapshot(transactionsQuery, (snap) => {
      setTransactions(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Transaction))
      loaded.transactions = true
      checkLoaded()
    })
    const unsubReceivables = onSnapshot(receivablesQuery, (snap) => {
      setReceivables(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as PendingReceivable))
      loaded.receivables = true
      checkLoaded()
    })

    return () => {
      unsubAccounts()
      unsubTransactions()
      unsubReceivables()
    }
  }, [user])

  async function addAccount(account: NewAccount) {
    if (!user) return
    await addDoc(collection(db, "users", user.uid, "accounts"), {
      ...account,
      order: Date.now(),
      updatedAt: Date.now(),
    })
  }

  async function updateAccount(id: string, fields: Partial<Account>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "accounts", id), { ...fields, updatedAt: Date.now() })
  }

  async function deleteAccount(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "accounts", id))
  }

  async function addTransaction(transaction: NewTransaction) {
    if (!user) return
    await addDoc(collection(db, "users", user.uid, "transactions"), {
      ...transaction,
      pendingReceivableId: null,
      createdAt: Date.now(),
    })
  }

  async function updateTransaction(id: string, fields: Partial<Transaction>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "transactions", id), fields)
  }

  async function deleteTransaction(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "transactions", id))
  }

  async function addReceivable(receivable: NewReceivable) {
    if (!user) return
    await addDoc(collection(db, "users", user.uid, "pendingReceivables"), {
      ...receivable,
      collectedAmount: 0,
      status: "pendiente",
      order: Date.now(),
      createdAt: Date.now(),
    })
  }

  async function updateReceivable(id: string, fields: Partial<PendingReceivable>) {
    if (!user) return
    await updateDoc(doc(db, "users", user.uid, "pendingReceivables", id), fields)
  }

  async function deleteReceivable(id: string) {
    if (!user) return
    await deleteDoc(doc(db, "users", user.uid, "pendingReceivables", id))
  }

  /** Records a (full or partial) collection: creates the real income transaction
   *  and updates the receivable's status, in one atomic batch. */
  async function registerCollection(
    receivable: PendingReceivable,
    { amount, accountId, date, category }: { amount: number; accountId: string; date?: string; category: string },
  ) {
    if (!user) return
    const batch = writeBatch(db)
    const txRef = doc(collection(db, "users", user.uid, "transactions"))
    batch.set(txRef, {
      type: "income",
      amount,
      date: date || todayKey(),
      category,
      accountId,
      fromAccountId: null,
      toAccountId: null,
      recurring: false,
      notes: `Cobro de: ${receivable.concept}`,
      pendingReceivableId: receivable.id,
      createdAt: Date.now(),
    })
    const collectedAmount = Math.round((receivable.collectedAmount + amount) * 100) / 100
    const status = collectedAmount >= receivable.agreedAmount ? "cobrado" : "parcial"
    batch.update(doc(db, "users", user.uid, "pendingReceivables", receivable.id), {
      collectedAmount,
      status,
      actualDate: status === "cobrado" ? date || todayKey() : receivable.actualDate,
    })
    await batch.commit()
  }

  return {
    accounts,
    transactions,
    receivables,
    loading,
    addAccount,
    updateAccount,
    deleteAccount,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addReceivable,
    updateReceivable,
    deleteReceivable,
    registerCollection,
  }
}
