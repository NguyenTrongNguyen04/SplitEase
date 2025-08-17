import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, Member, Group, Expense, Balance, Settlement, ExpenseCategory } from '../types';

type AppAction = 
  | { type: 'SET_USER'; payload: Member }
  | { type: 'ADD_GROUP'; payload: Group }
  | { type: 'UPDATE_GROUP'; payload: Group }
  | { type: 'DELETE_GROUP'; payload: string }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'UPDATE_BALANCES'; payload: Balance[] }
  | { type: 'ADD_SETTLEMENT'; payload: Settlement }
  | { type: 'UPDATE_SETTLEMENT'; payload: Settlement };

const defaultCategories: ExpenseCategory[] = [
  { id: '1', name: 'Ăn uống', icon: '🍽️', color: '#F59E0B' },
  { id: '2', name: 'Nhà ở', icon: '🏠', color: '#10B981' },
  { id: '3', name: 'Điện nước', icon: '💡', color: '#3B82F6' },
  { id: '4', name: 'Du lịch', icon: '✈️', color: '#8B5CF6' },
  { id: '5', name: 'Mua sắm', icon: '🛒', color: '#EF4444' },
  { id: '6', name: 'Giải trí', icon: '🎬', color: '#F97316' },
  { id: '7', name: 'Y tế', icon: '⚕️', color: '#06B6D4' },
  { id: '8', name: 'Khác', icon: '📝', color: '#6B7280' },
];

const initialState: AppState = {
  currentUser: null,
  groups: [],
  expenses: [],
  balances: [],
  settlements: [],
  categories: defaultCategories,
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, currentUser: action.payload };
    case 'ADD_GROUP':
      return { ...state, groups: [...state.groups, action.payload] };
    case 'UPDATE_GROUP':
      return {
        ...state,
        groups: state.groups.map(g => g.id === action.payload.id ? action.payload : g)
      };
    case 'DELETE_GROUP':
      return {
        ...state,
        groups: state.groups.filter(g => g.id !== action.payload)
      };
    case 'ADD_EXPENSE':
      return { ...state, expenses: [...state.expenses, action.payload] };
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(e => e.id === action.payload.id ? action.payload : e)
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter(e => e.id !== action.payload)
      };
    case 'UPDATE_BALANCES':
      return { ...state, balances: action.payload };
    case 'ADD_SETTLEMENT':
      return { ...state, settlements: [...state.settlements, action.payload] };
    case 'UPDATE_SETTLEMENT':
      return {
        ...state,
        settlements: state.settlements.map(s => s.id === action.payload.id ? action.payload : s)
      };
    default:
      return state;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}