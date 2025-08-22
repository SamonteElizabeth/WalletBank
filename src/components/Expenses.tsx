import React, { useState } from 'react';
import { Plus, X, Trash2, Filter, TrendingDown, Calendar, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFinance, ExpenseItem } from '../contexts/FinanceContext';

const EXPENSE_CATEGORIES = [
  'Food', 'Transportation', 'Shopping', 'Bills', 'Entertainment', 
  'Healthcare', 'Education', 'Housing', 'Insurance', 'Others'
];

const CATEGORY_GRADIENTS: Record<string, string> = {
  'Food': 'from-red-400 to-red-600',
  'Transportation': 'from-blue-400 to-blue-600',
  'Shopping': 'from-yellow-400 to-yellow-600',
  'Bills': 'from-indigo-400 to-indigo-600',
  'Entertainment': 'from-pink-400 to-pink-600',
  'Healthcare': 'from-green-400 to-green-600',
  'Education': 'from-purple-400 to-purple-600',
  'Housing': 'from-orange-400 to-orange-600',
  'Insurance': 'from-cyan-400 to-cyan-600',
  'Others': 'from-gray-400 to-gray-600',
};

export default function Expenses() {
  const { expenses, addExpense, deleteExpense, getAvailableBalance, getFilteredData, getAvailableMonths, savings } = useFinance();
  const [activeTab, setActiveTab] = useState<'1st' | '2nd'>('1st');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    fromSavings: false,
    savingsGoalId: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.amount) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const newExpense: Omit<ExpenseItem, 'id'> = {
        name: formData.name,
        category: formData.category,
        amount: parseFloat(formData.amount),
        date: formData.date,
        notes: formData.notes,
        cutoff: activeTab,
        fromSavings: formData.fromSavings,
        savingsGoalId: formData.fromSavings ? formData.savingsGoalId : undefined,
      };

      addExpense(newExpense);
      setFormData({
        name: '',
        category: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
        fromSavings: false,
        savingsGoalId: '',
      });
      setShowModal(false);
      alert('Expense added and saved successfully!');
    } catch (error) {
      alert((error as Error).message);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this expense entry?')) {
      deleteExpense(id);
    }
  };

  const availableMonths = getAvailableMonths();
  
  const filteredExpenses = (selectedMonth 
    ? getFilteredData('expenses', selectedMonth.split('-')[1], selectedMonth.split('-')[0])
    : expenses
  ).filter(item => {
    const matchesCutoff = item.cutoff === activeTab;
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesCutoff && matchesCategory;
  });

  const formatCurrency = (amount: number) => `₱${amount.toLocaleString()}`;
  const availableBalance = getAvailableBalance(activeTab);

  return (
    <div className="min-h-screen bg-gradient-to-br from-error-50 via-red-50 to-pink-50">
      <div className="p-6 pb-24">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-error-600 to-red-600 bg-clip-text text-transparent">
              Expense Tracker
            </h1>
          </div>
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-4 rounded-2xl transition-all duration-300 shadow-lg ${
                selectedCategory ? 'bg-gradient-to-r from-warning-500 to-orange-500 text-white' : 'bg-white/80 text-gray-600 backdrop-blur-sm'
              }`}
              onClick={() => setSelectedCategory(selectedCategory ? '' : 'Food')}
            >
              <Filter size={20} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-error-500 to-red-500 text-white p-4 rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl"
              onClick={() => setShowModal(true)}
            >
              <Plus size={24} />
            </motion.button>
          </div>
        </motion.div>

        {/* Balance Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`relative overflow-hidden p-8 rounded-3xl shadow-xl mb-8 ${
            availableBalance >= 0 
              ? 'bg-gradient-to-br from-success-500 via-emerald-500 to-green-600' 
              : 'bg-gradient-to-br from-error-500 via-red-500 to-red-600'
          }`}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>
          
          <div className="relative text-center text-white">
            <div className="flex items-center justify-center gap-3 mb-2">
              <ShoppingBag size={24} />
              <p className="text-lg font-semibold opacity-90">Available Balance</p>
            </div>
            <p className="text-4xl font-bold mb-2">
              {formatCurrency(availableBalance)}
            </p>
            <p className="text-sm opacity-80">
              {availableBalance >= 0 ? 'Safe to spend' : 'Budget exceeded!'}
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
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-error-500 focus:border-transparent transition-all duration-300 bg-white"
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
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-2 mb-6 shadow-lg border border-white/20"
        >
          <div className="flex">
            {(['1st', '2nd'] as const).map((tab) => (
              <motion.button
                key={tab}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex-1 py-4 px-6 rounded-xl font-bold transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-error-500 to-red-500 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab} Cut-Off
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Category Filter */}
        {selectedCategory && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-between items-center bg-gradient-to-r from-warning-100 to-orange-100 p-4 rounded-2xl mb-6 border border-warning-200"
          >
            <div className="flex items-center gap-3">
              <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${CATEGORY_GRADIENTS[selectedCategory]}`}></div>
              <span className="text-warning-800 font-bold">Filtered by: {selectedCategory}</span>
            </div>
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSelectedCategory('')}
              className="p-2 hover:bg-warning-200 rounded-xl transition-colors"
            >
              <X size={16} className="text-warning-600" />
            </motion.button>
          </motion.div>
        )}

        {/* Expenses List */}
        <div className="space-y-4">
          <AnimatePresence>
            {filteredExpenses.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/90 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-white/20 hover:shadow-md transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 bg-error-100 rounded-lg">
                      <TrendingDown className="text-error-600" size={16} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs text-white font-medium bg-gradient-to-r ${CATEGORY_GRADIENTS[item.category]}`}>
                          {item.category}
                        </span>
                        {item.fromSavings && (
                          <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full font-medium">
                            From Savings
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar size={12} />
                        <span>{new Date(item.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold bg-gradient-to-r from-error-600 to-red-600 bg-clip-text text-transparent">
                      {formatCurrency(item.amount)}
                    </span>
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
                
                {item.notes && (
                  <div className="mt-2 bg-gray-50 p-2 rounded-lg">
                    <p className="text-xs text-gray-600 italic">{item.notes}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredExpenses.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <div className="bg-white/50 backdrop-blur-sm rounded-3xl p-12 border border-white/20">
                <div className="w-20 h-20 bg-error-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag className="text-error-500" size={32} />
                </div>
                <p className="text-xl text-gray-600 mb-2 font-semibold">No expense entries yet</p>
                <p className="text-sm text-gray-500">Tap the + button to track your first expense</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Add Expense Modal */}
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
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-error-600 to-red-600 bg-clip-text text-transparent">
                      Add Expense
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">{activeTab} Cut-Off</p>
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
                      Expense Name *
                    </label>
                    <input
                      type="text"
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-error-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({...prev, name: e.target.value}))}
                      placeholder="e.g., Lunch, Gas, Groceries"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Category *
                    </label>
                    <select
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-error-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({...prev, category: e.target.value}))}
                      required
                    >
                      <option value="">Select Category</option>
                      {EXPENSE_CATEGORIES.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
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
                        className="w-full pl-8 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-error-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                        value={formData.amount}
                        onChange={(e) => setFormData(prev => ({...prev, amount: e.target.value}))}
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Date
                    </label>
                    <input
                      type="date"
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-error-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                      value={formData.date}
                      onChange={(e) => setFormData(prev => ({...prev, date: e.target.value}))}
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-3 mb-4">
                      <input
                        type="checkbox"
                        className="w-5 h-5 text-error-500 border-2 border-gray-300 rounded focus:ring-error-500"
                        checked={formData.fromSavings}
                        onChange={(e) => setFormData(prev => ({
                          ...prev, 
                          fromSavings: e.target.checked,
                          savingsGoalId: e.target.checked ? prev.savingsGoalId : ''
                        }))}
                      />
                      <span className="text-sm font-bold text-gray-700">Pay from Savings</span>
                    </label>
                    
                    {formData.fromSavings && (
                      <select
                        className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-error-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white"
                        value={formData.savingsGoalId}
                        onChange={(e) => setFormData(prev => ({...prev, savingsGoalId: e.target.value}))}
                        required={formData.fromSavings}
                      >
                        <option value="">Select Savings Goal</option>
                        {savings.filter(goal => goal.savedAmount > 0).map((goal) => (
                          <option key={goal.id} value={goal.id}>
                            {goal.name} (Available: ₱{goal.savedAmount.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      Notes
                    </label>
                    <textarea
                      className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-error-500 focus:border-transparent transition-all duration-300 bg-gray-50 focus:bg-white resize-none"
                      rows={4}
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({...prev, notes: e.target.value}))}
                      placeholder="Additional notes or description..."
                    />
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-full bg-gradient-to-r from-error-500 to-red-500 text-white py-4 rounded-2xl font-bold text-lg hover:shadow-xl transition-all duration-300"
                  >
                    Add Expense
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