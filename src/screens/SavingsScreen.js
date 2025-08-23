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

export default function SavingsScreen() {
  const { savings, addSavings, deleteSavings } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    savedAmount: '',
    notes: '',
  });

  const handleSubmit = async () => {
    if (!formData.name || !formData.targetAmount) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      await addSavings({
        name: formData.name,
        targetAmount: parseFloat(formData.targetAmount),
        savedAmount: parseFloat(formData.savedAmount || '0'),
        notes: formData.notes,
      });

      setFormData({
        name: '',
        targetAmount: '',
        savedAmount: '',
        notes: '',
      });
      setShowModal(false);
      Alert.alert('Success', 'Savings goal added successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to add savings goal');
    }
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Savings Goal',
      'Are you sure you want to delete this savings goal?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteSavings(id) },
      ]
    );
  };

  const formatCurrency = (amount) => `₱${amount.toLocaleString()}`;
  const calculateProgress = (saved, target) => Math.min((saved / target) * 100, 100);

  const totalSaved = savings.reduce((sum, goal) => sum + goal.savedAmount, 0);
  const totalTarget = savings.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  const renderSavingsItem = ({ item }) => {
    const progress = calculateProgress(item.savedAmount, item.targetAmount);
    const isCompleted = progress >= 100;

    return (
      <View style={styles.savingsItem}>
        <View style={styles.savingsInfo}>
          <View style={styles.savingsHeader}>
            <Text style={styles.savingsName}>{item.name}</Text>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDelete(item.id)}
            >
              <Ionicons name="trash-outline" size={20} color="#ef4444" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.amountContainer}>
            <Text style={styles.savedAmount}>{formatCurrency(item.savedAmount)}</Text>
            <Text style={styles.targetAmount}>of {formatCurrency(item.targetAmount)}</Text>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    width: `${progress}%`,
                    backgroundColor: isCompleted ? '#10b981' : '#3b82f6'
                  }
                ]} 
              />
            </View>
            <Text style={[
              styles.progressText,
              { color: isCompleted ? '#10b981' : '#3b82f6' }
            ]}>
              {progress.toFixed(1)}%
            </Text>
          </View>

          {isCompleted && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={16} color="#10b981" />
              <Text style={styles.completedText}>Goal Achieved! 🎉</Text>
            </View>
          )}

          {item.notes && <Text style={styles.savingsNotes}>{item.notes}</Text>}
          }
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Savings Goals</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowModal(true)}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Overall Progress Card */}
      <LinearGradient
        colors={['#3b82f6', '#2563eb']}
        style={styles.progressCard}
      >
        <View style={styles.progressHeader}>
          <Ionicons name="wallet" size={32} color="white" />
          <View style={styles.progressInfo}>
            <Text style={styles.progressLabel}>Total Saved</Text>
            <Text style={styles.progressAmount}>{formatCurrency(totalSaved)}</Text>
          </View>
        </View>
        
        <View style={styles.overallProgressBar}>
          <View 
            style={[styles.overallProgressFill, { width: `${overallProgress}%` }]} 
          />
        </View>
        
        <View style={styles.progressFooter}>
          <Text style={styles.progressPercentage}>{overallProgress.toFixed(1)}% of total goals</Text>
          <Text style={styles.goalsCount}>{savings.length} active goals</Text>
        </View>
      </LinearGradient>

      {/* Savings Goals List */}
      <FlatList
        data={savings}
        renderItem={renderSavingsItem}
        keyExtractor={(item) => item.id}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="wallet" size={64} color="#d1d5db" />
            <Text style={styles.emptyText}>No savings goals yet</Text>
            <Text style={styles.emptySubtext}>Tap the + button to create your first savings goal</Text>
          </View>
        }
      />

      {/* Add Savings Modal */}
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
            <Text style={styles.modalTitle}>New Savings Goal</Text>
            <TouchableOpacity onPress={handleSubmit}>
              <Text style={styles.saveButton}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Goal Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                placeholder="e.g., Emergency Fund, Vacation, New Car"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Target Amount *</Text>
              <TextInput
                style={styles.input}
                value={formData.targetAmount}
                onChangeText={(text) => setFormData(prev => ({ ...prev, targetAmount: text }))}
                placeholder="0.00"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Current Saved Amount</Text>
              <TextInput
                style={styles.input}
                value={formData.savedAmount}
                onChangeText={(text) => setFormData(prev => ({ ...prev, savedAmount: text }))}
                placeholder="0.00"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.notes}
                onChangeText={(text) => setFormData(prev => ({ ...prev, notes: text }))}
                placeholder="Goal description, timeline, or motivation..."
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
    backgroundColor: '#3b82f6',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCard: {
    margin: 20,
    padding: 24,
    borderRadius: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressInfo: {
    marginLeft: 16,
  },
  progressLabel: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  progressAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  overallProgressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    marginBottom: 12,
  },
  overallProgressFill: {
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 4,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressPercentage: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  goalsCount: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
  },
  savingsItem: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  savingsInfo: {
    flex: 1,
  },
  savingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  savingsName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  deleteButton: {
    padding: 4,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  savedAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3b82f6',
    marginRight: 8,
  },
  targetAmount: {
    fontSize: 14,
    color: '#6b7280',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    marginRight: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 45,
    textAlign: 'right',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  completedText: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '600',
    marginLeft: 4,
  },
  savingsNotes: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
    backgroundColor: '#f9fafb',
    padding: 8,
    borderRadius: 6,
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
    color: '#3b82f6',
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
});