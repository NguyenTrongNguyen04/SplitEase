import React from 'react';
import { useApp } from '../../context/AppContext';
import { Expense, Member } from '../../types';
import { formatCurrency } from '../../utils/calculations';
import { Clock, Users } from 'lucide-react';

interface RecentExpensesProps {
  expenses: Expense[];
  members: Member[];
}

export function RecentExpenses({ expenses, members }: RecentExpensesProps) {
  const getMemberName = (memberId: string) => {
    return members.find(m => m.id === memberId)?.name || 'Unknown';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Hôm qua';
    if (diffDays === 0) return 'Hôm nay';
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-200">
        <div className="flex items-center space-x-2 mb-4">
          <Clock size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Chi phí gần đây</h2>
        </div>
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Clock size={24} className="text-gray-400" />
          </div>
          <p className="text-gray-500 text-sm">Chưa có chi phí nào</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Clock size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Chi phí gần đây</h2>
        </div>
        <span className="text-sm text-gray-500">{expenses.length} khoản</span>
      </div>
      
      <div className="space-y-3">
        {expenses.map((expense) => (
          <div key={expense.id} className="border border-gray-100 rounded-lg p-3 hover:bg-gray-50 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-lg">{expense.category.icon}</span>
                  <h3 className="font-medium text-gray-900 truncate">{expense.title}</h3>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                  <span className="flex items-center space-x-1">
                    <Users size={14} />
                    <span>{expense.participants.length} người</span>
                  </span>
                  <span>{formatDate(expense.date)}</span>
                </div>
                
                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-gray-500">Thanh toán:</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-medium">
                        {getMemberName(expense.paidBy).charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="font-medium text-gray-700">{getMemberName(expense.paidBy)}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right ml-3">
                <div className="text-lg font-bold text-gray-900">
                  {formatCurrency(expense.amount)}
                </div>
                <div className="text-xs text-gray-500 capitalize">
                  {expense.splitType === 'equal' ? 'Chia đều' : 
                   expense.splitType === 'percentage' ? 'Theo %' : 'Tùy chỉnh'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {expenses.length > 5 && (
        <div className="mt-4 pt-4 border-t border-gray-200 text-center">
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            Xem tất cả chi phí
          </button>
        </div>
      )}
    </div>
  );
}