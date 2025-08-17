import React from 'react';
import { QrCode, CreditCard, Bell } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, calculateBalances, calculateSettlements } from '../../utils/calculations';
import { SettlementCard } from './SettlementCard';

export function Profile() {
  const { state } = useApp();

  if (!state.currentUser) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
        <p className="text-yellow-800">Vui lòng đăng nhập để xem thông tin cá nhân.</p>
      </div>
    );
  }

  // Calculate balances across all groups
  const allBalances = state.groups.flatMap(group => {
    const groupExpenses = state.expenses.filter(e => e.groupId === group.id);
    return calculateBalances(groupExpenses, group.members);
  });

  const myBalances = allBalances.filter(balance => balance.memberId === state.currentUser!.id);
  const totalNetBalance = myBalances.reduce((sum, balance) => sum + balance.netBalance, 0);

  // Get settlements involving current user
  const allSettlements = state.groups.flatMap(group => {
    const groupExpenses = state.expenses.filter(e => e.groupId === group.id);
    const balances = calculateBalances(groupExpenses, group.members);
    return calculateSettlements(balances);
  });

  const mySettlements = allSettlements.filter(settlement => 
    settlement.fromMember === state.currentUser!.id || settlement.toMember === state.currentUser!.id
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Thông tin cá nhân</h1>
        <p className="text-gray-600">Quản lý thông tin và theo dõi số dư của bạn</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-white text-2xl font-bold">
              {state.currentUser.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{state.currentUser.name}</h2>
            <p className="text-gray-600">{state.currentUser.email}</p>
            {state.currentUser.phoneNumber && (
              <p className="text-sm text-gray-500">{state.currentUser.phoneNumber}</p>
            )}
          </div>
        </div>
      </div>

      {/* Balance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              totalNetBalance >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <CreditCard size={24} className={
                totalNetBalance >= 0 ? 'text-green-600' : 'text-red-600'
              } />
            </div>
            <div>
              <p className="text-sm text-gray-600">Số dư tổng</p>
              <p className={`text-xl font-bold ${
                totalNetBalance >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(totalNetBalance)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Bell size={24} className="text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Cần thanh toán</p>
              <p className="text-xl font-bold text-gray-900">
                {mySettlements.filter(s => s.fromMember === state.currentUser!.id && s.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <QrCode size={24} className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Chờ nhận tiền</p>
              <p className="text-xl font-bold text-gray-900">
                {mySettlements.filter(s => s.toMember === state.currentUser!.id && s.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Settlements */}
      <div className="space-y-6">
        {/* Money to Pay */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cần thanh toán</h3>
          <div className="space-y-3">
            {mySettlements
              .filter(s => s.fromMember === state.currentUser!.id && s.status === 'pending')
              .map(settlement => (
                <SettlementCard key={settlement.id} settlement={settlement} type="pay" />
              ))}
            {mySettlements.filter(s => s.fromMember === state.currentUser!.id && s.status === 'pending').length === 0 && (
              <p className="text-gray-500 text-center py-4">Không có khoản nào cần thanh toán</p>
            )}
          </div>
        </div>

        {/* Money to Receive */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Chờ nhận tiền</h3>
          <div className="space-y-3">
            {mySettlements
              .filter(s => s.toMember === state.currentUser!.id && s.status === 'pending')
              .map(settlement => (
                <SettlementCard key={settlement.id} settlement={settlement} type="receive" />
              ))}
            {mySettlements.filter(s => s.toMember === state.currentUser!.id && s.status === 'pending').length === 0 && (
              <p className="text-gray-500 text-center py-4">Không có khoản nào chờ nhận</p>
            )}
          </div>
        </div>
      </div>

      {/* Banking Info */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông tin ngân hàng</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Số tài khoản
            </label>
            <input
              type="text"
              value={state.currentUser.bankAccount || ''}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập số tài khoản"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ngân hàng
            </label>
            <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Chọn ngân hàng</option>
              <option value="vietcombank">Vietcombank</option>
              <option value="techcombank">Techcombank</option>
              <option value="mbbank">MB Bank</option>
              <option value="acb">ACB</option>
              <option value="bidv">BIDV</option>
              <option value="vietinbank">VietinBank</option>
            </select>
          </div>
        </div>
        <button className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Cập nhật thông tin
        </button>
      </div>
    </div>
  );
}