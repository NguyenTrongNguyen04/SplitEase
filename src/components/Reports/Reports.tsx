import React, { useState } from 'react';
import { BarChart3, PieChart, Download, Filter } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, calculateBalances } from '../../utils/calculations';
import { ExpenseChart } from './ExpenseChart';
import { CategoryBreakdown } from './CategoryBreakdown';

export function Reports() {
  const { state } = useApp();
  const [selectedGroup, setSelectedGroup] = useState(state.groups[0]?.id || '');
  const [timeRange, setTimeRange] = useState('month');

  const currentGroup = state.groups.find(g => g.id === selectedGroup);
  const groupExpenses = currentGroup ? state.expenses.filter(e => e.groupId === currentGroup.id) : [];
  const balances = currentGroup ? calculateBalances(groupExpenses, currentGroup.members) : [];

  // Filter expenses by time range
  const now = new Date();
  const filteredExpenses = groupExpenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    switch (timeRange) {
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return expenseDate >= weekAgo;
      case 'month':
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        return expenseDate >= monthAgo;
      case 'quarter':
        const quarterAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        return expenseDate >= quarterAgo;
      case 'year':
        const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        return expenseDate >= yearAgo;
      default:
        return true;
    }
  });

  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const avgExpense = filteredExpenses.length > 0 ? totalExpenses / filteredExpenses.length : 0;
  const topSpender = balances.reduce((top, balance) => 
    balance.totalPaid > (top?.totalPaid || 0) ? balance : top, null as typeof balances[0] | null);

  const handleExport = () => {
    const csvContent = [
      ['Ngày', 'Tiêu đề', 'Danh mục', 'Người trả', 'Số tiền', 'Người tham gia'],
      ...filteredExpenses.map(expense => [
        new Date(expense.date).toLocaleDateString('vi-VN'),
        expense.title,
        expense.category.name,
        currentGroup?.members.find(m => m.id === expense.paidBy)?.name || 'Unknown',
        expense.amount.toString(),
        expense.participants.map(id => currentGroup?.members.find(m => m.id === id)?.name).join(', ')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `chi-tieu-${currentGroup?.name}-${timeRange}.csv`;
    link.click();
  };

  if (!currentGroup) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
        <p className="text-yellow-800">Chưa có nhóm nào để xem báo cáo.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Báo cáo chi tiêu</h1>
          <p className="text-gray-600">Phân tích và thống kê chi phí của nhóm</p>
        </div>
        <button
          onClick={handleExport}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2 transition-colors"
        >
          <Download size={20} />
          <span>Xuất báo cáo</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-4">
          <Filter size={20} className="text-gray-500" />
          <div className="flex space-x-4">
            {state.groups.length > 1 && (
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {state.groups.map(group => (
                  <option key={group.id} value={group.id}>{group.name}</option>
                ))}
              </select>
            )}
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="week">7 ngày qua</option>
              <option value="month">30 ngày qua</option>
              <option value="quarter">3 tháng qua</option>
              <option value="year">1 năm qua</option>
              <option value="all">Tất cả</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tổng chi tiêu</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalExpenses)}</p>
            </div>
            <BarChart3 size={24} className="text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Số giao dịch</p>
              <p className="text-2xl font-bold text-gray-900">{filteredExpenses.length}</p>
            </div>
            <PieChart size={24} className="text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Trung bình/giao dịch</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(avgExpense)}</p>
            </div>
            <BarChart3 size={24} className="text-purple-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Chi nhiều nhất</p>
              <p className="text-lg font-bold text-gray-900">{topSpender?.memberName || 'N/A'}</p>
              <p className="text-sm text-gray-600">{topSpender ? formatCurrency(topSpender.totalPaid) : ''}</p>
            </div>
            <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">👑</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpenseChart expenses={filteredExpenses} />
        <CategoryBreakdown expenses={filteredExpenses} />
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Chi tiết giao dịch</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mô tả
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Danh mục
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Người trả
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Số tiền
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Người tham gia
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredExpenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(expense.date).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {expense.title}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <span className="flex items-center space-x-2">
                      <span>{expense.category.icon}</span>
                      <span>{expense.category.name}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {currentGroup.members.find(m => m.id === expense.paidBy)?.name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(expense.amount)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="flex flex-wrap gap-1">
                      {expense.participants.slice(0, 3).map(participantId => {
                        const member = currentGroup.members.find(m => m.id === participantId);
                        return member ? (
                          <span key={participantId} className="bg-gray-100 px-2 py-1 rounded text-xs">
                            {member.name}
                          </span>
                        ) : null;
                      })}
                      {expense.participants.length > 3 && (
                        <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                          +{expense.participants.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}