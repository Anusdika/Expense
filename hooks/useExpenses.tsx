import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import type { Expense, ExpenseStatus, LineItem } from '@/types';

const API_BASE_URL = 'https://qmswebapi-uat-fne9cuc8hkg9grep.northcentralus-01.azurewebsites.net';
const PAGE_SIZE = 10;

interface ExpenseApiItem {
  ExpenseId: string;
  ExpenseTitle: string;
  Description: string | null;
  Status: string | null;
  ApprovalStatus: string;
  TotalPrice: number;
  UserID: string | null;
  ExpenseLines: null;
}

interface ExpenseListResponse {
  TotalPages: number;
  Data: ExpenseApiItem[];
  Success: boolean;
  Message?: string;
}

interface CreateExpenseInput {
  title: string;
  description: string;
  recordStatus: 'Y' | 'N';
  approvalStatus: ExpenseStatus;
  totalPrice: number;
}

interface ExpenseContextValue {
  expenses: Expense[];
  currentUserId: string | null;
  isLoading: boolean;
  error: string | null;
  refreshExpenses: () => Promise<void>;
  getStatusTotals: () => Record<ExpenseStatus, number>;
  getExpenseById: (id: string) => Expense | undefined;
  addExpense: (expense: Expense) => void;
  createExpense: (input: CreateExpenseInput) => Promise<void>;
  updateExpense: (updatedExpense: Expense) => void;
  addLineItem: (expenseId: string, lineItem: LineItem) => void;
  updateLineItem: (expenseId: string, updatedLineItem: LineItem) => void;
}

const ExpenseContext = createContext<ExpenseContextValue | null>(null);

function mapExpense(item: ExpenseApiItem): Expense {
  const status = item.ApprovalStatus?.toUpperCase();
  if (status !== 'OPEN' && status !== 'PENDING' && status !== 'APPROVED') {
    throw new Error(`Unknown approval status for expense ${item.ExpenseId}.`);
  }

  return {
    id: item.ExpenseId,
    title: item.ExpenseTitle,
    description: item.Description || '',
    cost: Number(item.TotalPrice),
    status,
    approver: '',
    dateSubmitted: '',
    comments: '',
    lineItems: [],
    recordStatus: item.Status || undefined,
    userId: item.UserID || undefined,
  };
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load expenses.';
}

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshExpenses = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const savedAuth = await SecureStore.getItemAsync('expense_auth');
      if (!savedAuth) {
        setCurrentUserId(null);
        throw new Error('Your session has expired. Please sign in again.');
      }

      const auth: { token?: string; user?: { UserId?: string } } = JSON.parse(savedAuth);
      setCurrentUserId(auth.user?.UserId || null);
      if (!auth.token) {
        throw new Error('Your session has expired. Please sign in again.');
      }

      const loadedExpenses: Expense[] = [];
      let totalPages = 1;

      for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
        const query = new URLSearchParams({
          approvalStatus: '',
          search: '',
          pageNumber: String(pageNumber),
          pageSize: String(PAGE_SIZE),
          sortBy: '',
          sortDir: '',
        });
        const response = await fetch(
          `${API_BASE_URL}/api/Expense/GetExpenseList?${query.toString()}`,
          {
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${auth.token}`,
            },
          }
        );

        let result: ExpenseListResponse;
        try {
          result = await response.json();
        } catch {
          throw new Error('The expense service returned an invalid response.');
        }

        if (response.status === 401) {
          await SecureStore.deleteItemAsync('expense_auth');
          throw new Error('Your session has expired. Please sign in again.');
        }
        if (!response.ok || result.Success !== true) {
          throw new Error(result.Message || 'Unable to load expenses from the server.');
        }
        if (!Array.isArray(result.Data) || !Number.isInteger(result.TotalPages)) {
          throw new Error('The expense service returned an unexpected response.');
        }

        totalPages = result.TotalPages;
        loadedExpenses.push(...result.Data.map(mapExpense));
      }

      setExpenses(loadedExpenses);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshExpenses();
  }, [refreshExpenses]);

  const getStatusTotals = () => {
    const totals: Record<ExpenseStatus, number> = { OPEN: 0, PENDING: 0, APPROVED: 0 };
    expenses.forEach(expense => {
      totals[expense.status] += expense.cost;
    });
    return totals;
  };

  const getExpenseById = (id: string) => expenses.find(expense => expense.id === id);

  const addExpense = (expense: Expense) => {
    setExpenses(previous => [...previous, expense]);
  };

  const createExpense = async (input: CreateExpenseInput) => {
    const savedAuth = await SecureStore.getItemAsync('expense_auth');
    if (!savedAuth) {
      throw new Error('Your session has expired. Please sign in again.');
    }

    const auth: { token?: string; user?: { UserId?: string } } = JSON.parse(savedAuth);
    if (!auth.token || !auth.user?.UserId) {
      throw new Error('Your session is missing the signed-in user. Please sign in again.');
    }

    const response = await fetch(`${API_BASE_URL}/api/Expense/ManageExpense`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify({
        Action: 'INSERT',
        ExpenseTitle: input.title,
        userId: auth.user.UserId,
        Description: input.description,
        Status: input.recordStatus,
        ApprovalStatus: input.approvalStatus,
        TotalPrice: input.totalPrice,
      }),
    });

    let result: { Success?: boolean; Message?: string } | null = null;
    if (response.status !== 204) {
      try {
        result = await response.json();
      } catch {
        throw new Error('The expense service returned an invalid response.');
      }
    }

    if (!response.ok || result?.Success === false) {
      if (response.status === 401) {
        await SecureStore.deleteItemAsync('expense_auth');
        throw new Error('Your session has expired. Please sign in again.');
      }
      throw new Error(result?.Message || 'Unable to create the expense.');
    }

    await refreshExpenses();
  };

  const updateExpense = (updatedExpense: Expense) => {
    setExpenses(previous =>
      previous.map(expense => expense.id === updatedExpense.id ? updatedExpense : expense)
    );
  };

  const addLineItem = (expenseId: string, lineItem: LineItem) => {
    setExpenses(previous =>
      previous.map(expense => {
        if (expense.id !== expenseId) return expense;

        const lineItems = [...expense.lineItems, lineItem];
        return {
          ...expense,
          lineItems,
          cost: lineItems.reduce((sum, item) => sum + item.cost, 0),
        };
      })
    );
  };

  const updateLineItem = (expenseId: string, updatedLineItem: LineItem) => {
    setExpenses(previous =>
      previous.map(expense => {
        if (expense.id !== expenseId) return expense;

        const lineItems = expense.lineItems.map(item =>
          item.id === updatedLineItem.id ? updatedLineItem : item
        );
        return {
          ...expense,
          lineItems,
          cost: lineItems.reduce((sum, item) => sum + item.cost, 0),
        };
      })
    );
  };

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        currentUserId,
        isLoading,
        error,
        refreshExpenses,
        getStatusTotals,
        getExpenseById,
        addExpense,
        createExpense,
        updateExpense,
        addLineItem,
        updateLineItem,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses(): ExpenseContextValue {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider.');
  }
  return context;
}
