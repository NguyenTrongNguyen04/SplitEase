export interface Member {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  phoneNumber?: string;
  bankAccount?: string;
  qrCode?: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  members: Member[];
  inviteCode: string; // Mã mời vào nhóm
  createdAt: string;
  createdBy: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: string; // Member ID
  splitType: 'equal' | 'percentage' | 'custom';
  splitDetails: { [memberId: string]: number }; // Amount or percentage
  participants: string[]; // Member IDs
  date: string;
  description?: string;
  receipt?: string;
  status: 'pending' | 'settled';
}

export interface Balance {
  memberId: string;
  memberName: string;
  totalPaid: number;
  totalOwed: number;
  netBalance: number; // positive = others owe this person, negative = this person owes others
}

export interface Settlement {
  id: string;
  fromMember: string;
  toMember: string;
  amount: number;
  status: 'pending' | 'completed';
  dueDate?: string;
  qrCode?: string;
  note?: string;
}

export interface AppState {
  currentUser: Member | null;
  groups: Group[];
  expenses: Expense[];
  balances: Balance[];
  settlements: Settlement[];
  categories: ExpenseCategory[];
}