import { Expense, Balance, Member, Settlement } from '../types';

export function calculateBalances(expenses: Expense[], members: Member[]): Balance[] {
  const balances: { [memberId: string]: Balance } = {};

  // Initialize balances for all members
  members.forEach(member => {
    balances[member.id] = {
      memberId: member.id,
      memberName: member.name,
      totalPaid: 0,
      totalOwed: 0,
      netBalance: 0,
    };
  });

  // Calculate from expenses
  expenses.forEach(expense => {
    if (expense.status === 'settled') return;

    const paidBy = expense.paidBy;
    const amount = expense.amount;

    // Add to totalPaid for the person who paid
    if (balances[paidBy]) {
      balances[paidBy].totalPaid += amount;
    }

    // Calculate how much each participant owes
    expense.participants.forEach(participantId => {
      if (!balances[participantId]) return;

      let owedAmount = 0;
      
      switch (expense.splitType) {
        case 'equal':
          owedAmount = amount / expense.participants.length;
          break;
        case 'percentage':
          owedAmount = (amount * expense.splitDetails[participantId]) / 100;
          break;
        case 'custom':
          owedAmount = expense.splitDetails[participantId];
          break;
      }

      balances[participantId].totalOwed += owedAmount;
    });
  });

  // Calculate net balance
  Object.values(balances).forEach(balance => {
    balance.netBalance = balance.totalPaid - balance.totalOwed;
  });

  return Object.values(balances);
}

export function calculateSettlements(balances: Balance[]): Settlement[] {
  const settlements: Settlement[] = [];
  const debtors = balances.filter(b => b.netBalance < 0);
  const creditors = balances.filter(b => b.netBalance > 0);

  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    
    const debtAmount = Math.abs(debtor.netBalance);
    const creditAmount = creditor.netBalance;
    
    const settlementAmount = Math.min(debtAmount, creditAmount);
    
    if (settlementAmount > 0) {
      settlements.push({
        id: `${debtor.memberId}-${creditor.memberId}-${Date.now()}`,
        fromMember: debtor.memberId,
        toMember: creditor.memberId,
        amount: settlementAmount,
        status: 'pending',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      });
    }
    
    debtor.netBalance += settlementAmount;
    creditor.netBalance -= settlementAmount;
    
    if (Math.abs(debtor.netBalance) < 0.01) debtorIndex++;
    if (Math.abs(creditor.netBalance) < 0.01) creditorIndex++;
  }

  return settlements;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
}

export function generateQRCode(amount: number, accountNumber: string, message: string): string {
  // Mock QR code generation - in real app, this would generate actual QR code
  const qrData = `BANK_TRANSFER|${accountNumber}|${amount}|${message}`;
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="white"/><text x="100" y="100" text-anchor="middle" font-size="12">${qrData}</text></svg>`;
}