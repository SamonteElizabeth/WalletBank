import React, { useState, useEffect } from 'react';
import ResetPinModal from './ResetPinModal'; 
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  HeartHandshake as Handshake,
  AlertCircle,
  Eye,
  EyeOff,
  RotateCcw,   // <-- Added reset icon import
  BarChart3,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useFinance } from '../contexts/FinanceContext';

export default function Dashboard() {
  const [userName, setUserName] = useState<string>('');
  const { income, expenses, savings, pautang, getFilteredData, getAvailableMonths } = useFinance();
  const navigate = useNavigate();
  const [showBalance, setShowBalance] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const availableMonths = getAvailableMonths();
  const [showResetPinModal, setShowResetPinModal] = useState(false);

  useEffect(() => {
    const storedName = localStorage.getItem('userName');
    if (storedName) {
      setUserName(storedName);
    }
  }, []);

  // Filter data based on selected month
  const getMonthlyData = () => {
    if (!selectedMonth) return { income, expenses, pautang }; 

    const [year, month] = selectedMonth.split('-');
    return {
      income: getFilteredData('income', month, year),
      expenses: getFilteredData('expenses', month, year),
      pautang: getFilteredData('pautang', month, year),
    };
  };

  const { income: filteredIncome, expenses: filteredExpenses, pautang: filteredPautang } = getMonthlyData();

  const calculateCutoffTotal = (items: any[], cutoff: string) =>
    items.filter(item => item.cutoff === cutoff).reduce((sum, item) => sum + item.amount, 0);

  const calculateTotalSavings = () => savings.reduce((sum, item) => sum + item.savedAmount, 0);

  const calculateTotalByType = (items: any[], type: string) =>
    items.filter(item => item.type === type).reduce((sum, item) => sum + item.amount, 0);

  const totalIncome = calculateCutoffTotal(filteredIncome, '1st') + calculateCutoffTotal(filteredIncome, '2nd');
  const totalExpenses = calculateCutoffTotal(filteredExpenses, '1st') + calculateCutoffTotal(filteredExpenses, '2nd');
  const netBalance = totalIncome - totalExpenses;

  const overduePautang = filteredPautang.filter(item => new Date(item.dueDate) < new Date() && item.status !== 'Paid').length;

  const formatCurrency = (amount: number) => `₱${amount.toLocaleString()}`;

  // Calculate expense data by category
  const getExpensesByCategory = () => {
    const categoryTotals: Record<string, number> = {};
    
    filteredExpenses.forEach(expense => {
      if (categoryTotals[expense.category]) {
        categoryTotals[expense.category] += expense.amount;
      } else {
        categoryTotals[expense.category] = expense.amount;
      }
    });

    return Object.entries(categoryTotals)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : '0'
      }))
      .sort((a, b) => b.amount - a.amount);
  };

  const expenseData = getExpensesByCategory();

  // Colors for the chart
  const CHART_COLORS = [
    '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', 
    '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f59e0b'
  ];

  // Prepare data for bar chart
  const barChartData = expenseData.map((item, index) => ({
    ...item,
    fill: CHART_COLORS[index % CHART_COLORS.length]
  }));

  const QuickActionButton = ({
    title,
    onClick,
    icon,
    color,
    delay,
  }: {
    title: string;
    onClick: () => void;
    icon: React.ReactNode;
    color: string;
    delay: number;
  }) => (
    <motion.button
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`flex items-center justify-center gap-2 p-3 rounded-xl text-white font-semibold shadow-lg transition-all duration-300 ${color} hover:shadow-xl`}
      onClick={onClick}
      type="button"
    >
      {icon}
      <span className="text-xs font-medium">{title}</span>
    </motion.button>
  );

  const StatCard = ({
    title,
    amount,
    subtitle,
    icon,
    color,
    delay,
  }: {
    title: string;
    amount: string;
    subtitle?: string;
    icon: React.ReactNode;
    color: string;
    delay: number;
  }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-center gap-2 mb-2">
        <div className={`p-1.5 rounded-lg ${color}`}>{icon}</div>
        <h3 className="text-xs font-semibold text-gray-600">{title}</h3>
      </div>
      <p
        className={`text-lg font-bold mb-1 ${
          title === 'Income'
            ? 'text-success-600'
            : title === 'Expenses'
            ? 'text-error-600'
            : title === 'Savings'
            ? 'text-primary-600'
            : 'text-warning-600'
        }`}
      >
        {amount}
      </p>
      {subtitle && <p className="text-[10px] text-gray-500 leading-tight">{subtitle}</p>}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <div className="p-6 pb-24">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {selectedMonth
                  ? `${new Date(selectedMonth + '-01').toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric',
                    })} Overview`
                  : `Hi ${userName || 'there'}! 👋`}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              {/* Status Indicator */}
              <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-full shadow-sm">
                <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
              </div>
              {/* Reset PIN Icon Button */}
              <button
                type="button"
                onClick={() => setShowResetPinModal(true)}
                className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                title="Reset your PIN"
              >
                <RotateCcw size={20} />
              </button>
            </div>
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
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 bg-white"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
            >
              <option value="">All Time</option>
              {availableMonths.map(month => {
                const [year, monthNum] = month.split('-');
                const monthName = new Date(parseInt(year), parseInt(monthNum) - 1).toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                });
                return (
                  <option key={month} value={month}>
                    {monthName}
                  </option>
                );
              })}
            </select>
          </motion.div>
        )}

        {/* Net Balance Hero Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className={`relative overflow-hidden p-8 rounded-3xl shadow-xl mb-8 ${
            netBalance >= 0
              ? 'bg-gradient-to-br from-success-500 via-success-600 to-success-700'
              : 'bg-gradient-to-br from-error-500 via-error-600 to-error-700'
          }`}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>

          <div className="relative text-center text-white">
            <div className="flex items-center justify-center gap-3 mb-2">
              <p className="text-lg font-semibold opacity-90">Net Balance</p>
              <button
                type="button"
                onClick={() => setShowBalance(!showBalance)}
                className="p-1 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
              >
                {showBalance ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
            <p className="text-4xl font-bold mb-4">{showBalance ? formatCurrency(netBalance) : '••••••'}</p>
            <div className="flex justify-center items-center gap-6 text-sm opacity-90">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} />
                <span>Income: {showBalance ? formatCurrency(totalIncome) : '••••'}</span>
              </div>
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="flex items-center gap-2">
                <TrendingDown size={16} />
                <span>Expenses: {showBalance ? formatCurrency(totalExpenses) : '••••'}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Alerts */}
        {overduePautang > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gradient-to-r from-warning-50 to-orange-50 border border-warning-200 p-4 rounded-2xl mb-6 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-warning-100 rounded-xl">
                <AlertCircle className="text-warning-600" size={20} />
              </div>
              <div>
                <p className="font-semibold text-warning-800">Overdue Payments</p>
                <p className="text-sm text-warning-700">
                  {overduePautang} overdue pautang payment{overduePautang > 1 ? 's' : ''}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatCard
            title="Income"
            amount={formatCurrency(totalIncome)}
            subtitle={`1st: ${formatCurrency(calculateCutoffTotal(filteredIncome, '1st'))} • 2nd: ${formatCurrency(
              calculateCutoffTotal(filteredIncome, '2nd')
            )}`}
            icon={<TrendingUp className="text-success-600" size={20} />}
            color="bg-success-100"
            delay={0.1}
          />
          <StatCard
            title="Expenses"
            amount={formatCurrency(totalExpenses)}
            subtitle={`1st: ${formatCurrency(calculateCutoffTotal(filteredExpenses, '1st'))} • 2nd: ${formatCurrency(
              calculateCutoffTotal(filteredExpenses, '2nd')
            )}`}
            icon={<TrendingDown className="text-error-600" size={20} />}
            color="bg-error-100"
            delay={0.2}
          />
          <StatCard
            title="Savings"
            amount={formatCurrency(calculateTotalSavings())}
            subtitle={`${savings.length} active goals`}
            icon={<PiggyBank className="text-primary-600" size={20} />}
            color="bg-primary-100"
            delay={0.3}
          />
          <StatCard
            title="Pautang"
            amount={formatCurrency(
              calculateTotalByType(filteredPautang, 'Lent') - calculateTotalByType(filteredPautang, 'Borrowed')
            )}
            subtitle={`Lent: ${formatCurrency(calculateTotalByType(filteredPautang, 'Lent'))} • Borrowed: ${formatCurrency(
              calculateTotalByType(filteredPautang, 'Borrowed')
            )}`}
            icon={<Handshake className="text-warning-600" size={20} />}
            color="bg-warning-100"
            delay={0.4}
          />
        </div>

        {/* Expense Breakdown Chart */}
        {expenseData.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.6 }}
            className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 mb-6 shadow-lg border border-white/20"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-6 bg-gradient-to-b from-error-500 to-error-600 rounded-full"></div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <BarChart3 className="text-error-600" size={20} />
                Expense Breakdown
              </h2>
              <div className="ml-auto text-sm font-bold text-gray-700">
                Total: {formatCurrency(totalExpenses)}
              </div>
            </div>
            
            <div className="space-y-6">
              {/* Bar Chart */}
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey="category" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `₱${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip 
                      formatter={(value: number) => [formatCurrency(value), 'Amount']}
                      labelFormatter={(label) => `Category: ${label}`}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Bar 
                      dataKey="amount" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Pie Chart */}
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseData}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={60}
                      paddingAngle={2}
                      dataKey="amount"
                    >
                      {expenseData.map((__, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [formatCurrency(value), 'Amount']}
                      labelFormatter={(label) => `Category: ${label}`}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              {/* Category List */}
              <div className="space-y-2">
                {expenseData.slice(0, 5).map((item, index) => (
                  <motion.div
                    key={item.category}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                      ></div>
                      <span className="text-sm font-medium text-gray-700">{item.category}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">{formatCurrency(item.amount)}</p>
                      <p className="text-xs text-gray-500">{item.percentage}%</p>
                    </div>
                  </motion.div>
                ))}
                
                {expenseData.length > 5 && (
                  <div className="text-center pt-2">
                    <span className="text-xs text-gray-500">
                      +{expenseData.length - 5} more categories
                    </span>
                  </div>
                )}
              </div>
              </div>
            </div>
            
            {/* Top Expense Category Highlight */}
            {expenseData.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2 }}
                className="mt-4 p-3 bg-gradient-to-r from-error-50 to-red-50 border border-error-200 rounded-xl"
              >
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-error-100 rounded-lg">
                    <TrendingDown className="text-error-600" size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-error-800">Highest Expense Category</p>
                    <p className="text-sm text-error-700">
                      <span className="font-bold">{expenseData[0].category}</span> - {formatCurrency(expenseData[0].amount)} ({expenseData[0].percentage}% of total)
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <div className="w-1 h-6 bg-gradient-to-b from-indigo-500 to-indigo-600 rounded-full"></div>
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <QuickActionButton
              title="Add Income"
              onClick={() => navigate('/income')}
              icon={<TrendingUp size={20} />}
              color="bg-gradient-to-r from-success-500 to-success-600 hover:from-success-600 hover:to-success-700"
              delay={0.9}
            />
            <QuickActionButton
              title="Add Expense"
              onClick={() => navigate('/expenses')}
              icon={<TrendingDown size={20} />}
              color="bg-gradient-to-r from-error-500 to-error-600 hover:from-error-600 hover:to-error-700"
              delay={1.0}
            />
            <QuickActionButton
              title="Add Savings"
              onClick={() => navigate('/savings')}
              icon={<PiggyBank size={20} />}
              color="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
              delay={1.1}
            />
            <QuickActionButton
              title="Add Pautang"
              onClick={() => navigate('/pautang')}
              icon={<Handshake size={20} />}
              color="bg-gradient-to-r from-warning-500 to-warning-600 hover:from-warning-600 hover:to-warning-700"
              delay={1.2}
            />
          </div>
        </motion.div>
      </div>

      {/* Reset PIN Modal */}
      {showResetPinModal && <ResetPinModal onClose={() => setShowResetPinModal(false)} />}
    </div>
  );
}
