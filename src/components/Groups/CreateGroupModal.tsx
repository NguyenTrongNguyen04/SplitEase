import React, { useState } from 'react';
import { X, Users, Copy, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

interface CreateGroupModalProps {
  onClose: () => void;
}

export function CreateGroupModal({ onClose }: CreateGroupModalProps) {
  const { dispatch } = useApp();
  const { userProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [showInviteCode, setShowInviteCode] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [copied, setCopied] = useState(false);

  // Generate a random 6-character invite code
  const generateInviteCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !userProfile) {
      alert('Vui lòng điền tên nhóm!');
      return;
    }

    setLoading(true);
    
    try {
      const newInviteCode = generateInviteCode();
      setInviteCode(newInviteCode);
      
      const newGroup = {
        id: `group-${Date.now()}`,
        name: formData.name.trim(),
        description: formData.description.trim(),
        members: [{
          id: userProfile.uid,
          name: userProfile.fullName,
          email: userProfile.email || '',
          phoneNumber: userProfile.phoneNumber,
          bankAccount: userProfile.bankAccount,
          avatar: userProfile.avatar
        }],
        inviteCode: newInviteCode,
        createdAt: new Date().toISOString(),
        createdBy: userProfile.uid
      };

      dispatch({ type: 'ADD_GROUP', payload: newGroup });
      setShowInviteCode(true);
    } catch (error) {
      console.error('Error creating group:', error);
      alert('Có lỗi xảy ra khi tạo nhóm. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const copyInviteCode = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleClose = () => {
    if (showInviteCode) {
      // If showing invite code, just close the modal
      onClose();
    } else {
      // If still in form, reset and close
      setFormData({ name: '', description: '' });
      onClose();
    }
  };

  if (showInviteCode) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-md w-full p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users size={32} className="text-green-600" />
            </div>
            
            <h2 className="text-xl font-bold text-gray-900 mb-2">Nhóm đã được tạo!</h2>
            <p className="text-gray-600 mb-6">
              Chia sẻ mã mời này với bạn bè để họ có thể tham gia nhóm
            </p>

            {/* Invite Code Display */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700 mb-1">Mã mời vào nhóm:</p>
                  <div className="text-2xl font-mono font-bold text-blue-600 tracking-wider">
                    {inviteCode}
                  </div>
                </div>
                <button
                  onClick={copyInviteCode}
                  className="ml-4 p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Sao chép mã"
                >
                  {copied ? <Check size={20} className="text-green-600" /> : <Copy size={20} />}
                </button>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-2">Cách sử dụng:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Chia sẻ mã này với bạn bè</li>
                  <li>Họ sẽ nhập mã vào trang "Tham gia nhóm"</li>
                  <li>Sau khi xác nhận, họ sẽ được thêm vào nhóm</li>
                </ol>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Hoàn tất
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Tạo nhóm mới</h2>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="groupName" className="block text-sm font-medium text-gray-700 mb-2">
              Tên nhóm *
            </label>
            <input
              id="groupName"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Nhập tên nhóm"
              required
            />
          </div>

          <div>
            <label htmlFor="groupDescription" className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả (tùy chọn)
            </label>
            <textarea
              id="groupDescription"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Mô tả về nhóm"
              rows={3}
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Đang tạo...' : 'Tạo nhóm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}