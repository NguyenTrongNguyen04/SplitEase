import React from 'react';
import { Balance } from '../../types';
import { formatCurrency } from '../../utils/calculations';
import { TrendingUp, TrendingDown, Minus, Users } from 'lucide-react';

interface BalanceOverviewProps {
  balances: Balance[];
}

export function BalanceOverview({ balances }: BalanceOverviewProps) {
  const totalMembers = balances.length;
  const creditors = balances.filter(b => b.netBalance > 0);
  const debtors = balances.filter(b => b.netBalance < 0);
  const settled = balances.filter(b => Math.abs(b.netBalance) < 0.01);

  if (balances.length === 0) {
    return (
      <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-200">
        <div className="flex items-center space-x-2 mb-4">
          <Users size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Tổng quan số dư</h2>
        </div>
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Users size={24} className="text-gray-400" />
          </div>
          <p className="text-gray-500 text-sm">Chưa có dữ liệu số dư</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Users size={20} className="text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Tổng quan số dư</h2>
        </div>
        <span className="text-sm text-gray-500">{totalMembers} thành viên</span>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-lg font-bold text-green-600">{creditors.length}</div>
          <div className="text-xs text-green-600">Được nợ</div>
        </div>
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <div className="text-lg font-bold text-red-600">{debtors.length}</div>
          <div className="text-xs text-red-600">Đang nợ</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-lg font-bold text-gray-600">{settled.length}</div>
          <div className="text-xs text-gray-600">Đã cân bằng</div>
        </div>
      </div>

      {/* Balances List */}
      <div className="space-y-3">
        {balances.map((balance) => (
          <div key={balance.memberId} className="border border-gray-100 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {balance.memberName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="font-medium text-gray-900">{balance.memberName}</div>
                  <div className="text-xs text-gray-500">
                    Đã trả: {formatCurrency(balance.totalPaid)} • Nợ: {formatCurrency(balance.totalOwed)}
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className={`flex items-center space-x-1 ${
                  balance.netBalance > 0 ? 'text-green-600' : 
                  balance.netBalance < 0 ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {balance.netBalance > 0 ? (
                    <TrendingUp size={16} />
                  ) : balance.netBalance < 0 ? (
                    <TrendingDown size={16} />
                  ) : (
                    <Minus size={16} />
                  )}
                  <span className="font-bold text-lg">
                    {formatCurrency(Math.abs(balance.netBalance))}
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  {balance.netBalance > 0 ? 'Được nợ' : 
                   balance.netBalance < 0 ? 'Đang nợ' : 'Đã cân bằng'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex space-x-2">
          <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
            Tạo thanh toán
          </button>
          <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
            Xem chi tiết
          </button>
        </div>
      </div>
    </div>
  );
}