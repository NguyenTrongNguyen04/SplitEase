import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Member } from '../../types';

interface AddMemberModalProps {
  groupId: string;
  onClose: () => void;
}

export function AddMemberModal({ groupId, onClose }: AddMemberModalProps) {
  const { state, dispatch } = useApp();
  const [memberData, setMemberData] = useState({ name: '', email: '' });

  const group = state.groups.find(g => g.id === groupId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!memberData.name.trim() || !memberData.email.trim() || !group) return;

    // Check if member already exists
    if (group.members.find(m => m.email === memberData.email.trim())) {
      alert('Thành viên này đã có trong nhóm!');
      return;
    }

    const newMember: Member = {
      id: `member-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: memberData.name.trim(),
      email: memberData.email.trim(),
    };

    const updatedGroup = {
      ...group,
      members: [...group.members, newMember]
    };

    dispatch({ type: 'UPDATE_GROUP', payload: updatedGroup });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Thêm thành viên</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên thành viên *
            </label>
            <input
              type="text"
              value={memberData.name}
              onChange={(e) => setMemberData({ ...memberData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập tên thành viên"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              value={memberData.email}
              onChange={(e) => setMemberData({ ...memberData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập email thành viên"
              required
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Thêm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}