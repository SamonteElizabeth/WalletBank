import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFinance } from '../contexts/FinanceContext';

const STATUS_OPTIONS = ['Unpaid', 'Partial', 'Paid'];

export default function PautangScreen() {
  const { pautang, addPautang, deletePautang } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('Lent');
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'Unpaid',
    notes: '',
  });

  const handleSubmit = async () => {
    if (!formData.name || !formData.amount) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      await addPautang({
        name: formData.name,
        amount: parseFloat(formData.amount),
        date: formData.date,
        dueDate: formData.dueDate,
        status: formData.status,
        notes: formData.notes,
        type: activeTab,
      });

      setFormData({
        name: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'Unpaid',
        notes: '',
      });
      setShowModal(false);
      Alert.alert('Success', 'Pautang added successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to add pautang');
    }
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Pautang',
      'Are you sure you want to delete this pautang entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deletePautang(id) },
      ]
    );
  };

  const calculateTotals = () => {
    const lentTotal = pautang.filter(item => item.type === 'Lent').reduce((sum, item) => sum + item.amount, 0);
    const borrowedTotal = pautang.filter(item => item.type === 'Borrowed').reduce((sum, item) => sum + item.amount, 0);
    return { lentTotal, borrowedTotal };
  };

  const { lentTotal, borrowedTotal } = calculateTotals();
  const netBalance = lentTotal - borrowedTotal;
  const filteredPautang = pautang.filter(item => item.type === activeTab);
  const formatCurrency = (amount) => `₱${amount.toLocaleString()}`;

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Paid': return '#10b981';
      case 'Partial': return '#f59e0b';
      default: return '#ef4444';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Paid': return 'checkmark-circle';
      case 'Partial': return 'time';
      default: return 'alert-circle';
    }
  };

  const renderPautangItem = ({ item }) => {
    const overdue = isOverdue(item.dueDate) && item.status !== 'Paid';
    const statusColor = getStatusColor(item.status);
    const statusIcon = getStatusIcon(item.status);

    return (
      <View style={[styles.pautangItem, overdue && styles.overdueItem]}>
        <View style={styles.pautangInfo}>
          <View style={styles.pautangHeader}>
            <Text style={styles.pautangName}>{item.name}</Text>
            <Text style={styles.pautangAmount}>{formatCurrency(item.amount)}</Text>
          </View>
          
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
              <Ionicons name={statusIcon} size={12} color="white" />
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
            {overdue && (
              <View style={styles.overdueBadge}>
                <Ionicons name="warning" size={12} color="#ef4444" />
                <Text style={styles.overdueText}>Overdue</Text>
              </View>
            )}
          </View>

          <View style={styles.dateContainer}>
            <Text style={styles.dateLabel}>Date: {new Date(item.date).toLocaleDateString()}</Text>
            <Text style={[styles.dateLabel, overdue && styles.overdueDate]}>
              Due: {new Date(item.dueDate).toLocaleDateString()}
            </Text>
          </View>

          {item.notes && <Text style={styles.pautangNotes}>{item.notes}</Text>}
          }
        </View>
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <Ionicons name="trash-outline" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Pautang Tracker</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowModal(true)}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <LinearGradient colors={['#10b981', '#059669']} style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Money Lent</Text>
          <Text style={styles.summaryAmount}>{formatCurrency(lentTotal)}</Text>
        </LinearGradient>
        
        <LinearGradient colors={['#ef4444', '#dc2626']} style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Money Borrowed</Text>
          <Text style={styles.summaryAmount}>{formatCurrency(borrowedTotal)}</Text>
        </LinearGradient>
      </View>

      {/* Net Balance Card */}
      <LinearGradient
        colors={netBalance >= 0 ? ['#10b981', '#059669'] : ['#ef4444', '#dc2626']}
        style={styles.balanceCard}
      >
        <Text style={styles.balanceLabel}>Net Balance</Text>
        <Text style={styles.balanceAmount}>{formatCurrency(Math.abs(netBalance))}</Text>
        <Text style={styles.balanceStatus}>
          {netBalance >= 0 ? 'You are owed money' : 'You owe money'}
        </Text>
      </LinearGradient>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'Lent' && styles.activeTab]}
          onPress={() => setActiveTab('Lent')}
        >
          <Text style={[styles.tabText, activeTab === 'Lent' && styles.activeTabText]}>
            Lent
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'Borrowed' && styles.activeTab]}
          onPress={() => setActiveTab('Borrowed')}
        >
          <Text style={[styles.tabText, activeTab === 'Borrowed' && styles.activeTabText]}>
            Borrowed
          </Text>
        </TouchableOpacity>
      </View>

      {/* Pautang List */}
      <FlatList
        data={filteredPautang}
        renderItem={renderPautangItem}
        keyExtractor={(item) => item.id}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>No {activeTab.toLowerCase()} money entries</Text>
            <Text style={styles.emptySubtext}>Tap the + button to track your first {activeTab.toLowerCase()} transaction</Text>
          </View>
        }
      />

      {/* Add Pautang Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New {activeTab}</Text>
            <TouchableOpacity onPress={handleSubmit}>
              <Text style={styles.saveButton}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Person's Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                placeholder="Enter person's name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Amount *</Text>
              <TextInput
                style={styles.input}
                value={formData.amount}
                onChangeText={(text) => setFormData(prev => ({ ...prev, amount: text }))}
                placeholder="0.00"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date</Text>
              <TextInput
                style={styles.input}
                value={formData.date}
                onChangeText={(text) => setFormData(prev => ({ ...prev, date: text }))}
                placeholder="YYYY-MM-DD"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Due Date</Text>
              <TextInput
                style={styles.input}
                value={formData.dueDate}
                onChangeText={(text) => setFormData(prev => ({ ...prev, dueDate: text }))}
                placeholder="YYYY-MM-DD"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Status</Text>
              <View style={styles.statusSelector}>
                {STATUS_OPTIONS.map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusOption,
                      formData.status === status && styles.selectedStatus,
                      { borderColor: getStatusColor(status) }
                    ]}
                    onPress={() => setFormData(prev => ({ ...prev, status }))}
                  >
                    <Ionicons 
                      name={getStatusIcon(status)} 
                      size={16} 
                      color={formData.status === status ? 'white' : getStatusColor(status)} 
                    />
                    <Text style={[
                      styles.statusOptionText,
                      formData.status === status && styles.selectedStatusText
                    ]}>
                      {status}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.notes}
                onChangeText={(text) => setFormData(prev => ({ ...prev, notes: text }))}
                placeholder="Additional notes, terms, or reminders..."
                multiline
                numberOfLines={4}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  addButton: {
    backgroundColor: '#f59e0b',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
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
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#f59e0b',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  activeTabText: {
    color: 'white',
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
  },
  pautangItem: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  overdueItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
    backgroundColor: '#fef2f2',
  },
  pautangInfo: {
    flex: 1,
  },
  pautangHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pautangName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  pautangAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f59e0b',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    marginLeft: 4,
  },
  overdueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  overdueText: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: '600',
    marginLeft: 4,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dateLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  overdueDate: {
    color: '#ef4444',
    fontWeight: '600',
  },
  pautangNotes: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    backgroundColor: '#f9fafb',
    padding: 8,
    borderRadius: 6,
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  cancelButton: {
    fontSize: 16,
    color: '#6b7280',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f59e0b',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  statusSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 2,
    borderRadius: 8,
    marginHorizontal: 4,
    backgroundColor: 'white',
  },
  selectedStatus: {
    backgroundColor: '#f59e0b',
    borderColor: '#f59e0b',
  },
  statusOptionText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
    color: '#374151',
  },
  selectedStatusText: {
    color: 'white',
  },
});