import React, { useState } from 'react';
import { Plus, Users, Edit2, Trash2, UserPlus, MoreVertical, Copy, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CreateGroupModal } from './CreateGroupModal';
import { AddMemberModal } from './AddMemberModal';
import { JoinGroupModal } from './JoinGroupModal';

export function GroupManagement() {
  const { state, dispatch } = useApp();
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showJoinGroup, setShowJoinGroup] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleDeleteGroup = (groupId: string) => {
    if (confirm('Bạn có chắc muốn xóa nhóm này?')) {
      dispatch({ type: 'DELETE_GROUP', payload: groupId });
    }
  };

  const handleAddMember = (groupId: string) => {
    setSelectedGroup(groupId);
    setShowAddMember(true);
  };

  const copyInviteCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Quản lý nhóm</h1>
          <p className="text-sm lg:text-base text-gray-600 mt-1">Tạo và quản lý các nhóm chi tiêu của bạn</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setShowJoinGroup(true)}
            className="w-full sm:w-auto bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 font-medium shadow-lg"
          >
            <UserPlus size={20} />
            <span>Tham gia nhóm</span>
          </button>
          <button
            onClick={() => setShowCreateGroup(true)}
            className="w-full sm:w-auto bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 font-medium shadow-lg"
          >
            <Plus size={20} />
            <span>Tạo nhóm mới</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {state.groups.length === 0 ? (
        <div className="text-center py-12 lg:py-16 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users size={32} className="text-gray-400" />
          </div>
          <h3 className="text-lg lg:text-xl font-semibold text-gray-900 mb-2">Chưa có nhóm nào</h3>
          <p className="text-sm lg:text-base text-gray-600 mb-6 max-w-md mx-auto">
            Tạo nhóm đầu tiên để bắt đầu quản lý chi phí cùng bạn bè, gia đình hoặc đồng nghiệp
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setShowJoinGroup(true)}
              className="bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 transition-colors font-medium"
            >
              Tham gia nhóm
            </button>
            <button
              onClick={() => setShowCreateGroup(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors font-medium"
            >
              Tạo nhóm đầu tiên
            </button>
          </div>
        </div>
      ) : (
        /* Groups Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          {state.groups.map((group) => (
            <div key={group.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 lg:p-6 hover:shadow-md transition-shadow">
              {/* Group Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">{group.name}</h3>
                  {group.description && (
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{group.description}</p>
                  )}
                </div>
                <div className="flex space-x-1 ml-2">
                  <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDeleteGroup(group.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Invite Code Section */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-xs font-medium text-blue-700 mb-1">Mã mời vào nhóm:</p>
                    <div className="text-lg font-mono font-bold text-blue-600 tracking-wider">
                      {group.inviteCode}
                    </div>
                  </div>
                  <button
                    onClick={() => copyInviteCode(group.inviteCode)}
                    className="ml-3 p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Sao chép mã"
                  >
                    {copiedCode === group.inviteCode ? (
                      <Check size={16} className="text-green-600" />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                </div>
              </div>

              {/* Members Section */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Thành viên:</span>
                  <span className="font-medium text-gray-900">{group.members.length} người</span>
                </div>

                {/* Member Avatars */}
                <div className="flex flex-wrap gap-2">
                  {group.members.slice(0, 4).map((member) => (
                    <div key={member.id} className="flex items-center space-x-2 bg-gray-50 px-3 py-2 rounded-lg">
                      <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs font-medium">
                          {member.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <span className="text-sm text-gray-700 truncate max-w-20">{member.name}</span>
                    </div>
                  ))}
                  {group.members.length > 4 && (
                    <div className="flex items-center space-x-2 bg-gray-50 px-3 py-2 rounded-lg">
                      <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-medium">+{group.members.length - 4}</span>
                      </div>
                      <span className="text-sm text-gray-600">khác</span>
                    </div>
                  )}
                </div>

                {/* Add Member Button */}
                <button
                  onClick={() => handleAddMember(group.id)}
                  className="w-full mt-4 bg-gray-50 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-100 flex items-center justify-center space-x-2 transition-colors border border-gray-200"
                >
                  <UserPlus size={16} />
                  <span className="font-medium">Thêm thành viên</span>
                </button>
              </div>

              {/* Group Footer */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Tạo ngày {new Date(group.createdAt).toLocaleDateString('vi-VN')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showCreateGroup && (
        <CreateGroupModal onClose={() => setShowCreateGroup(false)} />
      )}

      {showAddMember && selectedGroup && (
        <AddMemberModal
          groupId={selectedGroup}
          onClose={() => {
            setShowAddMember(false);
            setSelectedGroup(null);
          }}
        />
      )}

      {showJoinGroup && (
        <JoinGroupModal onClose={() => setShowJoinGroup(false)} />
      )}
    </div>
  );
}