import React from 'react';
import { Expense } from '../../types';
import { formatCurrency } from '../../utils/calculations';

interface CategoryBreakdownProps {
  expenses: Expense[];
}

export function CategoryBreakdown({ expenses }: CategoryBreakdownProps) {
  // Group expenses by category
  const expensesByCategory = expenses.reduce((acc, expense) => {
    const categoryId = expense.category.id;
    if (!acc[categoryId]) {
      acc[categoryId] = {
        category: expense.category,
        total: 0,
        count: 0
      };
    }
    acc[categoryId].total += expense.amount;
    acc[categoryId].count += 1;
    return acc;
  }, {} as { [categoryId: string]: { category: any, total: number, count: number } });

  const categoryData = Object.values(expensesByCategory)
    .sort((a, b) => b.total - a.total);

  const totalAmount = categoryData.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Chi tiêu theo danh mục</h3>
      
      {categoryData.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>Chưa có dữ liệu chi tiêu</p>
        </div>
      ) : (
        <div className="space-y-4">
          {categoryData.map((item) => {
            const percentage = totalAmount > 0 ? (item.total / totalAmount) * 100 : 0;
            
            return (
              <div key={item.category.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{item.category.icon}</span>
                    <span className="font-medium text-gray-900">{item.category.name}</span>
                    <span className="text-sm text-gray-500">({item.count} giao dịch)</span>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">{formatCurrency(item.total)}</div>
                    <div className="text-sm text-gray-500">{percentage.toFixed(1)}%</div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: item.category.color
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}