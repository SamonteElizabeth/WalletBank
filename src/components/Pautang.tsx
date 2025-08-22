import React, { useState } from 'react';
import { Plus, X, Edit, Trash2, Calendar, HeartHandshake as Handshake, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFinance, PautangItem } from '../contexts/FinanceContext';

const STATUS_OPTIONS = ['Unpaid', 'Partial', 'Paid'];
const STATUS_COLORS = {
'Unpaid': 'from-rose-500 to-rose-700',
  'Partial': 'from-amber-400 to-amber-600',
  'Paid': 'from-emerald-500 to-emerald-700', 
};

const STATUS_ICONS: Record<PautangItem['status'], LucideIcon> = {
  'Unpaid': AlertTriangle,
  'Partial': Clock,
  'Paid': CheckCircle,
};

export default function Pautang() {
  const { pautang, addPautang, updatePautang, deletePautang, getFilteredData, getAvailableMonths } = useFinance();
  const [activeTab, setActiveTab] = useState<'Lent' | 'Borrowed'>('Lent');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<PautangItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Unpaid' as 'Unpaid' | 'Partial' | 'Paid',
    notes: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'Unpaid',
      notes: '',
    });
    setEditingItem(null);
  };

  const handleEdit = (item: PautangItem) => {
    setFormData({
      name: item.name,
      amount: item.amount.toString(),
      date: item.date,
      dueDate: item.dueDate,
      status: item.status,
      notes: item.notes,
    });
    setEditingItem(item);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.amount) {
      alert('Please fill in all required fields');
      return;
    }

    if (editingItem) {
      updatePautang(editingItem.id, {
        name: formData.name,
        amount: parseFloat(formData.amount),
        date: formData.date,
        dueDate: formData.dueDate,
        status: formData.status,
        notes: formData.notes,
      });
      alert('Pautang updated and saved successfully!');
    } else {
      const newPautang: Omit<PautangItem, 'id'> = {
        name: formData.name,
        amount: parseFloat(formData.amount),
        date: formData.date,
        dueDate: formData.dueDate,
        status: formData.status,
        notes: formData.notes,
        type: activeTab,
      };
      addPautang(newPautang);
      alert('Pautang added and saved successfully!');
    }

    resetForm();
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this pautang entry?')) {
      deletePautang(id);
    }
  };

  const handleStatusUpdate = (item: PautangItem) => {
    const newStatus = prompt(`Current status: ${item.status}\n\nEnter new status (Unpaid, Partial, Paid):`);
    if (newStatus && STATUS_OPTIONS.includes(newStatus)) {
      updatePautang(item.id, { status: newStatus as any });
    }
  };

  const availableMonths = getAvailableMonths();
  
  const filteredPautang = (selectedMonth 
    ? getFilteredData('pautang', selectedMonth.split('-')[1], selectedMonth.split('-')[0])
    : pautang
  ).filter(item => item.type === activeTab);
  
  const formatCurrency = (amount: number) => `₱${amount.toLocaleString()}`;

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString();
  };

  const calculateTotals = () => {
    const lentTotal = pautang.filter(item => item.type === 'Lent').reduce((sum, item) => sum + item.amount, 0);
    const borrowedTotal = pautang.filter(item => item.type === 'Borrowed').reduce((sum, item) => sum + item.amount, 0);
    return { lentTotal, borrowedTotal };
  };

  const { lentTotal, borrowedTotal } = calculateTotals();
  const netBalance = lentTotal - borrowedTotal;

  return (
    <div className="min-h-screen bg-gradient-to-br from-warning-50 via-orange-50 to-amber-50">
      <div className="p-6 pb-24">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-warning-600 to-orange-600 bg-clip-text text-transparent">
              Pautang Tracker
            </h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-warning-500 to-orange-500 text-white p-4 rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            <Plus size={24} />
          </motion.button>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/20"
          >
            <div className="text-center">
              <div className="w-12 h-12 bg-success-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Handshake className="text-success-600" size={24} />
              </div>
              <p className="text-sm font-bold text-gray-600 mb-1">Money Lent</p>
              <p className="text-2xl font-bold bg-gradient-to-r from-success-600 to-emerald-600 bg-clip-text text-transparent">
                {formatCurrency(lentTotal)}
              </p>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/20"
          >
            <div className="text-center">
              <div className="w-12 h-12 bg-error-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Handshake className="text-error-600" size={24} />
              </div>
              <p className="text-sm font-bold text-gray-600 mb-1">Money Borrowed</p>
              <p className="text-2xl font-bold bg-gradient-to-r from-error-600 to-red-600 bg-clip-text text-transparent">
                {formatCurrency(borrowedTotal)}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Net Balance Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`relative overflow-hidden p-8 rounded-3xl shadow-xl mb-8 ${
            netBalance >= 0 
              ? 'bg-gradient-to-br from-success-500 via-emerald-500 to-green-600' 
              : 'bg-gradient-to-br from-error-500 via-red-500 to-red-600'
          }`}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>
          
          <div className="relative text-center text-white">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Handshake size={24} />
              <p className="text-lg font-semibold opacity-90">Net Balance</p>
            </div>
            <p className="text-4xl font-bold mb-2">
              {formatCurrency(Math.abs(netBalance))}
            </p>
            <p className="text-sm opacity-80">
              {netBalance >= 0 ? 'You are owed money' : 'You owe money'}
            </p>
          </div>
        </motion.div>

        {/* Month Filter */}
        {availableMonths.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 mb-6 shadow-lg border border-white/20"
          >
            <label className="block text-sm font-bold text-gray-700 mb-2">Filter by Month</label>
            <select
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-warning-500 focus:border-transparent transition-all duration-300 bg-white"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="">All Months</option>
              {availableMonths.map((month) => {
                const [year, monthNum] = month.split('-');
                const monthName = new Date(parseInt(year), parseInt(monthNum) - 1).toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                });
                return (
                  <option key={month} value={month}>{monthName}</option>
                );
              })}
            </select>
          </motion.div>
        )}

        {/* Tab Selector */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-2 mb-8 shadow-lg border border-white/20"
        >
          <div className="flex">
            {(['Lent', 'Borrowed'] as const).map((tab) => (
              <motion.button
                key={tab}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex-1 py-4 px-6 rounded-xl font-bold transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-warning-500 to-orange-500 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Pautang List */}
        <div className="space-y-4">
          <AnimatePresence>
            {filteredPautang.map((item, index) => {
              const overdue = isOverdue(item.dueDate) && item.status !== 'Paid';
              const StatusIcon = STATUS_ICONS[item.status];

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-sm border transition-all duration-300 hover:shadow-md ${
                    overdue ? 'border-error-300 bg-error-50/50' : 'border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3 flex-1">
                      <div className={`p-2 rounded-lg bg-gradient-to-r ${STATUS_COLORS[item.status]}`}>
                        <StatusIcon className="text-white" size={16} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleStatusUpdate(item)}
                          className={`inline-block px-2 py-1 rounded-full text-xs text-white font-medium bg-gradient-to-r ${STATUS_COLORS[item.status]} hover:shadow-md transition-all duration-300`}
                        >
                          {item.status}
                        </motion.button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold bg-gradient-to-r from-warning-600 to-orange-600 bg-clip-text text-transparent">
                        {formatCurrency(item.amount)}
                      </span>
                      <div className="flex gap-1">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleEdit(item)}
                          className="p-2 text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          <Edit size={16} />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-error-500 hover:bg-error-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Calendar size={12} />
                      <div>
                        <p className="font-medium">Date</p>
                        <p>{new Date(item.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Calendar size={12} className={overdue ? 'text-error-500' : 'text-gray-600'} />
                      <div>
                        <p className={`font-medium ${overdue ? 'text-error-600' : 'text-gray-600'}`}>Due Date</p>
                        <p className={overdue ? 'text-error-600 font-bold' : 'text-gray-600'}>
                          {new Date(item.dueDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {overdue && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-gradient-to-r from-error-50 to-red-50 border border-error-200 text-error-700 px-3 py-2 rounded-lg text-xs font-bold mb-2 flex items-center gap-2"
                    >
                      <AlertTriangle size={14} />
                      Overdue Payment!
                    </motion.div>
                  )}

                  {item.notes && (
                    <div className="bg-gray-50 p-2 rounded-lg">
                      <p className="text-xs text-gray-600 italic">{item.notes}</p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filteredPautang.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="bg-white/50 backdrop-blur-sm rounded-3xl p-12 border border-white/20">
                <div className="w-20 h-20 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Handshake className="text-warning-500" size={32} />
                </div>
                <p className="text-xl text-gray-600 mb-2 font-semibold">No {activeTab.toLowerCase()} money entries</p>
                <p className="text-sm text-gray-500">Tap the + button to track your first {activeTab.toLowerCase()} transaction</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Add/Edit Pautang Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end justify-center z-50"
              onClick={() => setShowModal(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: "spring", damping: 25, stiffness: 500 }}
                className="bg-white w-full max-w-md rounded-t-3xl p-8 max-h-[90vh] overflow-y-auto shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-warning-600 to-orange-600 bg-clip-text text-transparent">
                      {editingItem ? `Edit ${editingItem.type}` : `New ${activeTab}`}
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">Track money transactions</p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowModal(false)}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <X size={24} />
                  </motion.button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Person's Name *
                    </label>
                    <input
                      type="text"
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-warning-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
                      placeholder="Enter person's name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Amount *
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">₱</span>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full pl-8 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-warning-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                        value={formData.amount}
                        onChange={(e) => setFormData(prev => ({...prev, amount: e.target.value}))}
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Date
                      </label>
                      <input
                        type="date"
                        className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-warning-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                        value={formData.date}
                        onChange={(e) => setFormData(prev => ({...prev, date: e.target.value}))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Due Date
                      </label>
                      <input
                        type="date"
                        className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-warning-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                        value={formData.dueDate}
                        onChange={(e) => setFormData(prev => ({...prev, dueDate: e.target.value}))}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Status
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {STATUS_OPTIONS.map((status) => {
                        const StatusIcon = STATUS_ICONS[status as keyof typeof STATUS_ICONS];
                        return (
                          <motion.button
                            key={status}
                            type="button"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className={`py-3 px-4 rounded-2xl border-2 font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
                              formData.status === status
                                ? `bg-gradient-to-r ${STATUS_COLORS[status as keyof typeof STATUS_COLORS]} text-white border-transparent shadow-lg`
                                : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                            onClick={() => setFormData(prev => ({...prev, status: status as any}))}
                          >
                            <StatusIcon size={16} />
                            {status}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Notes
                    </label>
                    <textarea
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-warning-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white resize-none"
                      rows={4}
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({...prev, notes: e.target.value}))}
                      placeholder="Additional notes, terms, or reminders..."
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-full bg-gradient-to-r from-warning-500 to-orange-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-xl transition-all duration-300"
                  >
                    {editingItem ? 'Update' : 'Add'} Pautang
                  </motion.button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}