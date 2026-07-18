import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { db } from '../services/db'
import { Transaction, Budget, Category, Settings, Notification } from '../types'

export const useCategories = (userId?: string) => {
  return useQuery<Category[]>({
    queryKey: ['categories', userId],
    queryFn: () => db.getCategories(userId || ''),
    enabled: !!userId
  })
}

export const useTransactions = (userId?: string) => {
  return useQuery<Transaction[]>({
    queryKey: ['transactions', userId],
    queryFn: () => db.getTransactions(userId || ''),
    enabled: !!userId
  })
}

export const useBudgets = (userId?: string) => {
  return useQuery<Budget[]>({
    queryKey: ['budgets', userId],
    queryFn: () => db.getBudgets(userId || ''),
    enabled: !!userId
  })
}

export const useSettings = (userId?: string) => {
  return useQuery<Settings>({
    queryKey: ['settings', userId],
    queryFn: () => db.getSettings(userId || ''),
    enabled: !!userId
  })
}

export const useNotifications = (userId?: string) => {
  return useQuery<Notification[]>({
    queryKey: ['notifications', userId],
    queryFn: () => db.getNotifications(userId || ''),
    enabled: !!userId
  })
}

// --- MUTATIONS ---

export const useFinanceMutations = (userId?: string) => {
  const queryClient = useQueryClient()

  // Transactions mutations
  const addTransactionMutation = useMutation({
    mutationFn: (transaction: Omit<Transaction, 'id' | 'created_at' | 'profile_id'>) =>
      db.addTransaction(userId || '', transaction),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', userId] })
      queryClient.invalidateQueries({ queryKey: ['budgets', userId] })
      queryClient.invalidateQueries({ queryKey: ['notifications', userId] })
    }
  })

  const updateTransactionMutation = useMutation({
    mutationFn: ({ id, type, updates }: { id: string; type: 'income' | 'expense'; updates: Partial<Transaction> }) =>
      db.updateTransaction(userId || '', id, type, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', userId] })
      queryClient.invalidateQueries({ queryKey: ['budgets', userId] })
      queryClient.invalidateQueries({ queryKey: ['notifications', userId] })
    }
  })

  const deleteTransactionMutation = useMutation({
    mutationFn: ({ id, type }: { id: string; type: 'income' | 'expense' }) =>
      db.deleteTransaction(userId || '', id, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', userId] })
      queryClient.invalidateQueries({ queryKey: ['budgets', userId] })
      queryClient.invalidateQueries({ queryKey: ['notifications', userId] })
    }
  })

  // Budgets mutations
  const addBudgetMutation = useMutation({
    mutationFn: (budget: Omit<Budget, 'id' | 'created_at' | 'profile_id'>) =>
      db.addBudget(userId || '', budget),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', userId] })
      queryClient.invalidateQueries({ queryKey: ['notifications', userId] })
    }
  })

  const deleteBudgetMutation = useMutation({
    mutationFn: (id: string) => db.deleteBudget(userId || '', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', userId] })
    }
  })

  // Settings mutations
  const updateSettingsMutation = useMutation({
    mutationFn: (updates: Partial<Settings>) => db.updateSettings(userId || '', updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings', userId] })
    }
  })

  // Notifications mutations
  const markNotificationsReadMutation = useMutation({
    mutationFn: () => db.markNotificationsRead(userId || ''),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', userId] })
    }
  })

  const clearNotificationsMutation = useMutation({
    mutationFn: () => db.clearNotifications(userId || ''),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', userId] })
    }
  })

  return {
    addTransaction: addTransactionMutation.mutateAsync,
    isAddingTransaction: addTransactionMutation.isPending,

    updateTransaction: updateTransactionMutation.mutateAsync,
    isUpdatingTransaction: updateTransactionMutation.isPending,

    deleteTransaction: deleteTransactionMutation.mutateAsync,
    isDeletingTransaction: deleteTransactionMutation.isPending,

    addBudget: addBudgetMutation.mutateAsync,
    isAddingBudget: addBudgetMutation.isPending,

    deleteBudget: deleteBudgetMutation.mutateAsync,
    isDeletingBudget: deleteBudgetMutation.isPending,

    updateSettings: updateSettingsMutation.mutateAsync,
    isUpdatingSettings: updateSettingsMutation.isPending,

    markNotificationsRead: markNotificationsReadMutation.mutateAsync,
    clearNotifications: clearNotificationsMutation.mutateAsync
  }
}
