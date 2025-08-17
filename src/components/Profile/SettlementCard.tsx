import React, { useState } from 'react';
import { QrCode, CheckCircle, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Settlement } from '../../types';
import { formatCurrency, generateQRCode } from '../../utils/calculations';

interface SettlementCardProps {
  settlement: Settlement;
  type: 'pay' | 'receive';
}

export function SettlementCard({ settlement, type }: SettlementCardProps) {
  const { state, dispatch } = useApp();
  const [showQR, setShowQR] = useState(false);

  const otherMemberId = type === 'pay' ? settlement.toMember : settlement.fromMember;
  
  // Find the member across all groups
  let otherMember = null;
  for (const group of state.groups) {
    const member = group.members.find(m => m.id === otherMemberId);
    if (member) {
      otherMember = member;
      break;
    }
  }

  if (!otherMember) return null;

  const handleMarkAsPaid = () => {
    const updatedSettlement: Settlement = {
      ...settlement,
      status: 'completed'
    };
    dispatch({ type: 'UPDATE_SETTLEMENT', payload: updatedSettlement });
  };

  const qrCode = generateQRCode(
    settlement.amount,
    otherMember.bankAccount || '1234567890',
    `ChiphiHub - ${settlement.id}`
  );

  return (
    <div className={`border rounded-lg p-4 ${type === 'pay' ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-medium ${
              type === 'pay' ? 'bg-red-500' : 'bg-green-500'
            }`}>
              {otherMember.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="font-medium text-gray-900">
                {type === 'pay' ? `Trả cho ${otherMember.name}` : `Nhận từ ${otherMember.name}`}
              </p>
              <p className="text-sm text-gray-600">{otherMember.email}</p>
            </div>
          </div>
          
          <div className="mt-3">
            <p className="text-lg font-bold text-gray-900">
              {formatCurrency(settlement.amount)}
            </p>
            {settlement.dueDate && (
              <p className="text-sm text-gray-600">
                Hạn: {new Date(settlement.dueDate).toLocaleDateString('vi-VN')}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {settlement.status === 'pending' ? (
            <>
              <Clock size={16} className="text-yellow-600" />
              <span className="text-sm text-yellow-600">Chờ xử lý</span>
            </>
          ) : (
            <>
              <CheckCircle size={16} className="text-green-600" />
              <span className="text-sm text-green-600">Đã hoàn thành</span>
            </>
          )}
        </div>
      </div>

      {settlement.status === 'pending' && (
        <div className="mt-4 flex space-x-2">
          {type === 'pay' && (
            <>
              <button
                onClick={() => setShowQR(!showQR)}
                className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
              >
                <QrCode size={16} />
                <span>QR Code</span>
              </button>
              <button
                onClick={handleMarkAsPaid}
                className="flex-1 bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700 transition-colors"
              >
                Đã chuyển
              </button>
            </>
          )}
          
          {type === 'receive' && (
            <button
              onClick={handleMarkAsPaid}
              className="flex-1 bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700 transition-colors"
            >
              Xác nhận đã nhận
            </button>
          )}
        </div>
      )}

      {showQR && (
        <div className="mt-4 p-4 bg-white rounded-lg border text-center">
          <div className="w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-3">
            <img src={qrCode} alt="QR Code" className="w-40 h-40" />
          </div>
          <p className="text-sm text-gray-600 mb-2">
            Quét mã QR để chuyển khoản
          </p>
          <p className="text-xs text-gray-500">
            STK: {otherMember.bankAccount || '1234567890'}
          </p>
          <p className="text-xs text-gray-500">
            Nội dung: ChiphiHub - {settlement.id}
          </p>
        </div>
      )}
    </div>
  );
}