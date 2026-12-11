export type ExpenseStatus = 'OPEN' | 'PENDING' | 'APPROVED';

export interface LineItem {
  id: string;
  date: string;
  description: string;
  category: string;
  cost: number;
  imageUri?: string;
}

export interface Expense {
  id: string;
  title: string;
  description: string;
  cost: number;
  status: ExpenseStatus;
  approver: string;
  dateSubmitted: string;
  comments: string;
  lineItems: LineItem[];
  recordStatus?: string;
  userId?: string;
}