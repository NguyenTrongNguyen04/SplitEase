import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, calculateBalances } from '../../utils/calculations';
import { RecentExpenses } from './RecentExpenses';
import { BalanceOverview } from './BalanceOverview';

export function Dashboard() {
  const { state } = useApp();
  const { userProfile } = useAuth();
  
  const currentGroup = state.groups[0]; // For demo, use first group
  const groupExpenses = state.expenses.filter(e => e.groupId === currentGroup?.id);
  const balances = currentGroup ? calculateBalances(groupExpenses, currentGroup.members) : [];
  
  const totalExpenses = groupExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalMembers = currentGroup?.members.length || 0;
  const avgPerPerson = totalMembers > 0 ? totalExpenses / totalMembers : 0;
  const myBalance = userProfile ? balances.find(b => b.memberId === userProfile.uid) : null;

  const stats = [
    {
      label: 'Tổng chi phí',
      value: formatCurrency(totalExpenses),
      icon: DollarSign,
      color: 'bg-blue-500',
      change: '+12.5%',
      trend: 'up'
    },
    {
      label: 'Số dư của tôi',
      value: myBalance ? formatCurrency(myBalance.netBalance) : '0₫',
      icon: myBalance && myBalance.netBalance >= 0 ? TrendingUp : TrendingDown,
      color: myBalance && myBalance.netBalance >= 0 ? 'bg-green-500' : 'bg-red-500',
      change: myBalance ? (myBalance.netBalance >= 0 ? 'Được nợ' : 'Đang nợ') : '',
      trend: myBalance && myBalance.netBalance >= 0 ? 'up' : 'down'
    },
    {
      label: 'TB/người',
      value: formatCurrency(avgPerPerson),
      icon: Users,
      color: 'bg-purple-500',
      change: `${totalMembers} thành viên`,
      trend: 'neutral'
    }
  ];

  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="px-1">
        <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm lg:text-base text-gray-600">Tổng quan chi phí và số dư nhóm</p>
      </div>

      {!currentGroup ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 lg:p-6 text-center">
          <p className="text-yellow-800 text-sm lg:text-base">Chưa có nhóm nào. Hãy tạo nhóm đầu tiên để bắt đầu!</p>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="bg-white p-4 lg:p-6 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-xs lg:text-sm font-medium text-gray-600">{stat.label}</p>
                      <p className="text-lg lg:text-2xl font-bold text-gray-900 mt-1 lg:mt-2">{stat.value}</p>
                      <p className={`text-xs lg:text-sm mt-1 lg:mt-2 flex items-center ${
                        stat.trend === 'up' ? 'text-green-600' : 
                        stat.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {stat.change}
                      </p>
                    </div>
                    <div className={`w-10 h-10 lg:w-12 lg:h-12 ${stat.color} rounded-lg flex items-center justify-center ml-3`}>
                      <Icon size={20} className="text-white lg:w-6 lg:h-6" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            <RecentExpenses expenses={groupExpenses.slice(0, 5)} members={currentGroup.members} />
            <BalanceOverview balances={balances} />
          </div>
        </>
      )}
    </div>
  );
}