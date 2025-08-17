import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Expense, Member } from '../../types';
import { formatCurrency } from '../../utils/calculations';
import { ArrowLeft, Save, Users, DollarSign, Tag, Calendar, FileText } from 'lucide-react';

export function AddExpense() {
  const { state, dispatch } = useApp();
  const [formData, setFormData] = useState({
    amount: '',
    categoryId: '',
    paidBy: '',
    splitType: 'equal' as 'equal' | 'percentage' | 'custom',
    participants: [] as string[],
    customSplit: {} as { [memberId: string]: string },
    description: '',
    groupId: ''
  });

  const currentGroup = state.groups.find(g => g.id === formData.groupId) || state.groups[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.amount || !formData.categoryId || !formData.paidBy || !currentGroup) {
      alert('Vui lòng điền đầy đủ thông tin!');
      return;
    }

    if (formData.participants.length === 0) {
      alert('Vui lòng chọn ít nhất một người tham gia!');
      return;
    }

    const category = state.categories.find(c => c.id === formData.categoryId);
    if (!category) return;

    let splitDetails: { [memberId: string]: number } = {};

    if (formData.splitType === 'equal') {
      const amountPerPerson = parseFloat(formData.amount) / formData.participants.length;
      formData.participants.forEach(participantId => {
        splitDetails[participantId] = amountPerPerson;
      });
    } else if (formData.splitType === 'custom') {
      const totalCustom = Object.values(formData.customSplit).reduce((sum, val) => sum + parseFloat(val || '0'), 0);
      if (Math.abs(totalCustom - parseFloat(formData.amount)) > 0.01) {
        alert('Tổng tiền chia không đúng với số tiền chi!');
        return;
      }
      formData.participants.forEach(participantId => {
        splitDetails[participantId] = parseFloat(formData.customSplit[participantId] || '0');
      });
    } else if (formData.splitType === 'percentage') {
      const totalPercent = Object.values(formData.customSplit).reduce((sum, val) => sum + parseFloat(val || '0'), 0);
      if (Math.abs(totalPercent - 100) > 0.01) {
        alert('Tổng phần trăm phải bằng 100%!');
        return;
      }
      formData.participants.forEach(participantId => {
        splitDetails[participantId] = parseFloat(formData.customSplit[participantId] || '0');
      });
    }

    const newExpense: Expense = {
      id: `expense-${Date.now()}`,
      groupId: currentGroup.id,
      title: `${category.name} - ${formatCurrency(parseFloat(formData.amount))}`,
      amount: parseFloat(formData.amount),
      category,
      paidBy: formData.paidBy,
      splitType: formData.splitType,
      splitDetails,
      participants: formData.participants,
      date: new Date().toISOString(),
      description: formData.description.trim(),
      status: 'pending'
    };

    dispatch({ type: 'ADD_EXPENSE', payload: newExpense });
    
    // Reset form
    setFormData({
      amount: '',
      categoryId: '',
      paidBy: '',
      splitType: 'equal',
      participants: [],
      customSplit: {},
      description: '',
      groupId: currentGroup.id
    });

    alert('Đã thêm khoản chi phí thành công!');
  };

  const toggleParticipant = (memberId: string) => {
    const isSelected = formData.participants.includes(memberId);
    let newParticipants;
    
    if (isSelected) {
      newParticipants = formData.participants.filter(id => id !== memberId);
      // Remove from custom split if exists
      const newCustomSplit = { ...formData.customSplit };
      delete newCustomSplit[memberId];
      setFormData({ ...formData, participants: newParticipants, customSplit: newCustomSplit });
    } else {
      newParticipants = [...formData.participants, memberId];
      setFormData({ ...formData, participants: newParticipants });
    }
  };

  const updateCustomSplit = (memberId: string, value: string) => {
    setFormData({
      ...formData,
      customSplit: { ...formData.customSplit, [memberId]: value }
    });
  };

  const getMemberName = (memberId: string) => {
    return currentGroup?.members.find(m => m.id === memberId)?.name || 'Unknown';
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Thêm chi phí mới</h1>
        <p className="text-sm lg:text-base text-gray-600 mt-1">Ghi lại khoản chi phí và chia sẻ với nhóm</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-200 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <FileText size={20} className="mr-2 text-blue-600" />
            Thông tin cơ bản
          </h2>
          
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Số tiền (VNĐ) *
            </label>
            <div className="relative">
              <DollarSign size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0"
                min="0"
                step="1000"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Danh mục *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {state.categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, categoryId: category.id })}
                  className={`p-3 rounded-lg border-2 text-center transition-all ${
                    formData.categoryId === category.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{category.icon}</div>
                  <div className="text-xs font-medium text-gray-700">{category.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Group Selection */}
          {state.groups.length > 1 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Chọn nhóm
              </label>
              <select
                value={formData.groupId}
                onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
              >
                {state.groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Payment Details */}
        <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-200 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <Users size={20} className="mr-2 text-blue-600" />
            Chi tiết thanh toán
          </h2>
          
          {/* Paid By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ai đã thanh toán? *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {currentGroup?.members.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, paidBy: member.id })}
                  className={`p-3 rounded-lg border-2 text-center transition-all ${
                    formData.paidBy === member.id
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-white text-sm font-medium">
                      {member.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-gray-700">{member.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Split Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cách chia tiền
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'equal', label: 'Chia đều', icon: '⚖️' },
                { id: 'percentage', label: 'Theo %', icon: '📊' },
                { id: 'custom', label: 'Tùy chỉnh', icon: '✏️' }
              ].map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, splitType: type.id as any })}
                  className={`p-3 rounded-lg border-2 text-center transition-all ${
                    formData.splitType === type.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-xl mb-1">{type.icon}</div>
                  <div className="text-xs font-medium text-gray-700">{type.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Participants */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Người tham gia *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {currentGroup?.members.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => toggleParticipant(member.id)}
                  className={`p-3 rounded-lg border-2 text-center transition-all ${
                    formData.participants.includes(member.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="text-white text-sm font-medium">
                      {member.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-gray-700">{member.name}</div>
                  {formData.participants.includes(member.id) && (
                    <div className="text-xs text-blue-600 font-medium">✓ Đã chọn</div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Split Details */}
          {formData.splitType !== 'equal' && formData.participants.length > 0 && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                {formData.splitType === 'percentage' ? 'Phần trăm cho mỗi người' : 'Số tiền cho mỗi người'}
              </label>
              {formData.participants.map((participantId) => (
                <div key={participantId} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm font-medium">
                      {getMemberName(participantId).charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-700 flex-1">
                    {getMemberName(participantId)}
                  </span>
                  <input
                    type="number"
                    value={formData.customSplit[participantId] || ''}
                    onChange={(e) => updateCustomSplit(participantId, e.target.value)}
                    placeholder={formData.splitType === 'percentage' ? '0' : '0'}
                    min="0"
                    step={formData.splitType === 'percentage' ? '1' : '1000'}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center"
                  />
                  <span className="text-sm text-gray-500 w-8">
                    {formData.splitType === 'percentage' ? '%' : '₫'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Additional Information */}
        <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-200 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <Calendar size={20} className="mr-2 text-blue-600" />
            Thông tin bổ sung
          </h2>
          
          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả (tùy chọn)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Thêm ghi chú về khoản chi phí..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base resize-none"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="sticky bottom-4 lg:static">
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:bg-blue-700 transition-colors shadow-lg flex items-center justify-center space-x-2"
          >
            <Save size={20} />
            <span>Lưu chi phí</span>
          </button>
        </div>
      </form>
    </div>
  );
}