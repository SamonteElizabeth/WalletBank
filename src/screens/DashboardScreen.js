import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '../contexts/FinanceContext';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { income, expenses, savings, pautang, getAvailableBalance } = useFinance();

  const calculateTotals = () => {
    const totalIncome = income.reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
    const totalSavings = savings.reduce((sum, item) => sum + item.savedAmount, 0);
    const lentTotal = pautang.filter(item => item.type === 'Lent').reduce((sum, item) => sum + item.amount, 0);
    const borrowedTotal = pautang.filter(item => item.type === 'Borrowed').reduce((sum, item) => sum + item.amount, 0);
    
    return {
      totalIncome,
      totalExpenses,
      totalSavings,
      netBalance: totalIncome - totalExpenses,
      pautangBalance: lentTotal - borrowedTotal,
    };
  };

  const { totalIncome, totalExpenses, totalSavings, netBalance, pautangBalance } = calculateTotals();

  const formatCurrency = (amount) => `₱${amount.toLocaleString()}`;

  const StatCard = ({ title, amount, icon, colors, subtitle }) => (
    <LinearGradient colors={colors} style={styles.statCard}>
      <View style={styles.statHeader}>
        <Ionicons name={icon} size={24} color="white" />
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={styles.statAmount}>{formatCurrency(amount)}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
      }
    </LinearGradient>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Hi there! 👋</Text>
          <Text style={styles.title}>Financial Overview</Text>
        </View>

        {/* Net Balance Card */}
        <LinearGradient
          colors={netBalance >= 0 ? ['#10b981', '#059669'] : ['#ef4444', '#dc2626']}
          style={styles.balanceCard}
        >
          <Text style={styles.balanceLabel}>Net Balance</Text>
          <Text style={styles.balanceAmount}>{formatCurrency(Math.abs(netBalance))}</Text>
          <Text style={styles.balanceStatus}>
            {netBalance >= 0 ? 'You\'re doing great!' : 'Consider reducing expenses'}
          </Text>
        </LinearGradient>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Income"
            amount={totalIncome}
            icon="trending-up"
            colors={['#10b981', '#059669']}
          />
          <StatCard
            title="Expenses"
            amount={totalExpenses}
            icon="trending-down"
            colors={['#ef4444', '#dc2626']}
          />
          <StatCard
            title="Savings"
            amount={totalSavings}
            icon="wallet"
            colors={['#3b82f6', '#2563eb']}
            subtitle={`${savings.length} goals`}
          />
          <StatCard
            title="Pautang"
            amount={Math.abs(pautangBalance)}
            icon="people"
            colors={['#f59e0b', '#d97706']}
            subtitle={pautangBalance >= 0 ? 'You are owed' : 'You owe'}
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="add-circle" size={32} color="#10b981" />
              <Text style={styles.actionText}>Add Income</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="remove-circle" size={32} color="#ef4444" />
              <Text style={styles.actionText}>Add Expense</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="save" size={32} color="#3b82f6" />
              <Text style={styles.actionText}>Save Money</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="people" size={32} color="#f59e0b" />
              <Text style={styles.actionText}>Track Pautang</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  greeting: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  balanceCard: {
    margin: 20,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  balanceStatus: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 60) / 2,
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginLeft: 8,
  },
  statAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  statSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  quickActions: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: (width - 60) / 2,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
    textAlign: 'center',
  },
});