import React from 'react';
import { Expense } from '../../types';
import { formatCurrency } from '../../utils/calculations';

interface ExpenseChartProps {
  expenses: Expense[];
}

export function ExpenseChart({ expenses }: ExpenseChartProps) {
  // Group expenses by date
  const expensesByDate = expenses.reduce((acc, expense) => {
    const date = new Date(expense.date).toLocaleDateString('vi-VN');
    acc[date] = (acc[date] || 0) + expense.amount;
    return acc;
  }, {} as { [date: string]: number });

  const dates = Object.keys(expensesByDate).sort();
  const maxAmount = Math.max(...Object.values(expensesByDate), 0);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Chi tiêu theo ngày</h3>
      
      {dates.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>Chưa có dữ liệu chi tiêu</p>
        </div>
      ) : (
        <div className="space-y-3">
          {dates.slice(-10).map((date) => { // Show last 10 days
            const amount = expensesByDate[date];
            const percentage = maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
            
            return (
              <div key={date} className="flex items-center space-x-3">
                <div className="w-20 text-sm text-gray-600 text-right">
                  {date}
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-4 relative">
                  <div
                    className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="w-24 text-sm font-medium text-right">
                  {formatCurrency(amount)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}