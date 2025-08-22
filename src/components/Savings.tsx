import React, { useState } from 'react';
import { Plus, X, Edit, Trash2, PiggyBank, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFinance, SavingsGoal } from '../contexts/FinanceContext';

export default function Savings() {
  const { savings, addSavings, updateSavings, deleteSavings } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<SavingsGoal | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    savedAmount: '',
    notes: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      targetAmount: '',
      savedAmount: '',
      notes: '',
    });
    setEditingItem(null);
  };

  const handleEdit = (item: SavingsGoal) => {
    setFormData({
      name: item.name,
      targetAmount: item.targetAmount.toString(),
      savedAmount: item.savedAmount.toString(),
      notes: item.notes,
    });
    setEditingItem(item);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.targetAmount) {
      alert('Please fill in all required fields');
      return;
    }

    if (editingItem) {
      updateSavings(editingItem.id, {
        name: formData.name,
        targetAmount: parseFloat(formData.targetAmount),
        savedAmount: parseFloat(formData.savedAmount || '0'),
        notes: formData.notes,
      });
      alert('Savings goal updated and saved successfully!');
    } else {
      const newSavings: Omit<SavingsGoal, 'id'> = {
        name: formData.name,
        targetAmount: parseFloat(formData.targetAmount),
        savedAmount: parseFloat(formData.savedAmount || '0'),
        notes: formData.notes,
      };
      addSavings(newSavings);
      alert('Savings goal added and saved successfully!');
    }

    resetForm();
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this savings goal?')) {
      deleteSavings(id);
    }
  };

  const handleAddFunds = (goal: SavingsGoal) => {
    const amount = prompt(`Add money to "${goal.name}" savings goal:`);
    const additionalAmount = parseFloat(amount || '0');
    if (additionalAmount > 0) {
      updateSavings(goal.id, {
        savedAmount: goal.savedAmount + additionalAmount,
      });
      alert(`₱${additionalAmount.toLocaleString()} added to ${goal.name}!`);
    }
  };

  const formatCurrency = (amount: number) => `₱${amount.toLocaleString()}`;

  const calculateProgress = (saved: number, target: number) => {
    return Math.min((saved / target) * 100, 100);
  };

  const totalSaved = savings.reduce((sum, goal) => sum + goal.savedAmount, 0);
  const totalTarget = savings.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-50">
      <div className="p-6 pb-24">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent">
              Savings Goals
            </h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-primary-500 to-blue-500 text-white p-4 rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            <Plus size={24} />
          </motion.button>
        </motion.div>

        {/* Overall Progress Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden p-8 rounded-3xl shadow-xl mb-8 bg-gradient-to-br from-primary-500 via-blue-500 to-indigo-600"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>
          
          <div className="relative text-center text-white">
            <div className="flex items-center justify-center gap-3 mb-4">
              <PiggyBank size={32} />
              <div>
                <p className="text-lg font-semibold opacity-90">Total Saved</p>
                <p className="text-4xl font-bold">{formatCurrency(totalSaved)}</p>
              </div>
            </div>
            <div className="bg-white/20 rounded-full h-3 mb-3 overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${overallProgress}%` }}
                transition={{ delay: 0.5, duration: 1 }}
                className="bg-white h-3 rounded-full"
              />
            </div>
            <div className="flex justify-between text-sm opacity-90">
              <span>{overallProgress.toFixed(1)}% of total goals</span>
              <span>{savings.length} active goals</span>
            </div>
          </div>
        </motion.div>

        {/* Savings Goals List */}
        <div className="space-y-6">
          <AnimatePresence>
            {savings.map((item, index) => {
              const progress = calculateProgress(item.savedAmount, item.targetAmount);
              const isCompleted = progress >= 100;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-white/20 hover:shadow-md transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3 flex-1">
                      <div className={`p-2 rounded-lg ${isCompleted ? 'bg-success-100' : 'bg-primary-100'}`}>
                        <Target className={`${isCompleted ? 'text-success-600' : 'text-primary-600'}`} size={16} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent">
                            {formatCurrency(item.savedAmount)}
                          </span>
                          <span className="text-xs text-gray-500">of {formatCurrency(item.targetAmount)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleAddFunds(item)}
                        className="p-2 text-success-500 hover:bg-success-50 rounded-lg transition-colors"
                      >
                        <Plus size={16} />
                      </motion.button>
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

                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-gray-600">Progress</span>
                      <span className={`text-xs font-bold ${isCompleted ? 'text-success-500' : 'text-primary-500'}`}>
                        {progress.toFixed(1)}%
                      </span>
                    </div>
                    <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ delay: 0.3 + index * 0.1, duration: 0.8 }}
                        className={`h-2 rounded-full transition-all duration-500 ${
                          isCompleted 
                            ? 'bg-gradient-to-r from-success-400 to-success-600' 
                            : 'bg-gradient-to-r from-primary-400 to-blue-500'
                        }`}
                      />
                    </div>
                  </div>

                  {isCompleted && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-gradient-to-r from-success-50 to-emerald-50 border border-success-200 text-success-700 px-3 py-2 rounded-lg text-xs font-bold mb-2 flex items-center gap-2"
                    >
                      <span>🎉</span>
                      Goal Achieved! Congratulations!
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

          {savings.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="bg-white/50 backdrop-blur-sm rounded-3xl p-12 border border-white/20">
                <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <PiggyBank className="text-primary-500" size={32} />
                </div>
                <p className="text-xl text-gray-600 mb-2 font-semibold">No savings goals yet</p>
                <p className="text-sm text-gray-500">Tap the + button to create your first savings goal</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Add/Edit Savings Modal */}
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
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-blue-600 bg-clip-text text-transparent">
                      {editingItem ? 'Edit Savings Goal' : 'New Savings Goal'}
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">Build your financial future</p>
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
                      Goal Name *
                    </label>
                    <input
                      type="text"
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
                      placeholder="e.g., Emergency Fund, Vacation, New Car"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Target Amount *
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">₱</span>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full pl-8 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                        value={formData.targetAmount}
                        onChange={(e) => setFormData(prev => ({...prev, targetAmount: e.target.value}))}
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Current Saved Amount
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">₱</span>
                      <input
                        type="number"
                        step="0.01"
                        className="w-full pl-8 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                        value={formData.savedAmount}
                        onChange={(e) => setFormData(prev => ({...prev, savedAmount: e.target.value}))}
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Notes
                    </label>
                    <textarea
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white resize-none"
                      rows={4}
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({...prev, notes: e.target.value}))}
                      placeholder="Goal description, timeline, or motivation..."
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-full bg-gradient-to-r from-primary-500 to-blue-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-xl transition-all duration-300"
                  >
                    {editingItem ? 'Update Goal' : 'Create Goal'}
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