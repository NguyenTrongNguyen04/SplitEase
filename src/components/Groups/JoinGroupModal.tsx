import React, { useState } from 'react';
import { X, Users, AlertCircle, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

interface JoinGroupModalProps {
  onClose: () => void;
}

export function JoinGroupModal({ onClose }: JoinGroupModalProps) {
  const { state, dispatch } = useApp();
  const { userProfile } = useAuth();
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [foundGroup, setFoundGroup] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inviteCode.trim() || !userProfile) {
      setError('Vui lòng nhập mã mời!');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Find group by invite code
      const group = state.groups.find(g => g.inviteCode === inviteCode.trim().toUpperCase());
      
      if (!group) {
        setError('Mã mời không hợp lệ hoặc đã hết hạn!');
        return;
      }

      // Check if user is already a member
      if (group.members.find(m => m.id === userProfile.uid)) {
        setError('Bạn đã là thành viên của nhóm này!');
        return;
      }

      setFoundGroup(group);
      setSuccess(true);
    } catch (error) {
      console.error('Error joining group:', error);
      setError('Có lỗi xảy ra. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const confirmJoinGroup = () => {
    if (!foundGroup || !userProfile) return;

    try {
      // Add user to group
      const updatedGroup = {
        ...foundGroup,
        members: [...foundGroup.members, {
          id: userProfile.uid,
          name: userProfile.fullName,
          email: userProfile.email || '',
          phoneNumber: userProfile.phoneNumber,
          bankAccount: userProfile.bankAccount,
          avatar: userProfile.avatar
        }]
      };

      dispatch({ type: 'UPDATE_GROUP', payload: updatedGroup });
      onClose();
    } catch (error) {
      console.error('Error confirming join:', error);
      setError('Có lỗi xảy ra khi tham gia nhóm. Vui lòng thử lại!');
    }
  };

  if (success && foundGroup) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-md w-full p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-green-600" />
            </div>
            
            <h2 className="text-xl font-bold text-gray-900 mb-2">Xác nhận tham gia nhóm</h2>
            
            {/* Group Info */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6 text-left">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">
                    {foundGroup.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{foundGroup.name}</h3>
                  {foundGroup.description && (
                    <p className="text-sm text-gray-600">{foundGroup.description}</p>
                  )}
                </div>
              </div>
              
              <div className="text-sm text-gray-600">
                <p><strong>Thành viên hiện tại:</strong> {foundGroup.members.length} người</p>
                <p><strong>Mã mời:</strong> <span className="font-mono">{foundGroup.inviteCode}</span></p>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              Bạn có muốn tham gia nhóm <strong>{foundGroup.name}</strong> không?
            </p>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setSuccess(false);
                  setFoundGroup(null);
                  setInviteCode('');
                }}
                className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={confirmJoinGroup}
                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Tham gia nhóm
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Tham gia nhóm</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users size={32} className="text-blue-600" />
          </div>
          <p className="text-gray-600">
            Nhập mã mời để tham gia nhóm mới
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="inviteCode" className="block text-sm font-medium text-gray-700 mb-2">
              Mã mời vào nhóm *
            </label>
            <input
              id="inviteCode"
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center font-mono text-lg tracking-wider"
              placeholder="ABCD12"
              maxLength={6}
              required
            />
            <p className="text-xs text-gray-500 mt-1 text-center">
              Mã mời gồm 6 ký tự (chữ và số)
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle size={20} className="text-red-500 flex-shrink-0" />
              <span className="text-sm text-red-700">{error}</span>
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Đang kiểm tra...' : 'Tham gia nhóm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 