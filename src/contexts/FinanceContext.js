import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FinanceContext = createContext();

export function FinanceProvider({ children }) {
  const [income, setIncome] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [savings, setSavings] = useState([]);
  const [pautang, setPautang] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [incomeData, expensesData, savingsData, pautangData, notesData] = await Promise.all([
        AsyncStorage.getItem('budgetmate_income'),
        AsyncStorage.getItem('budgetmate_expenses'),
        AsyncStorage.getItem('budgetmate_savings'),
        AsyncStorage.getItem('budgetmate_pautang'),
        AsyncStorage.getItem('budgetmate_notes'),
      ]);

      setIncome(incomeData ? JSON.parse(incomeData) : []);
      setExpenses(expensesData ? JSON.parse(expensesData) : []);
      setSavings(savingsData ? JSON.parse(savingsData) : []);
      setPautang(pautangData ? JSON.parse(pautangData) : []);
      setNotes(notesData ? JSON.parse(notesData) : []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveData = async (key, data) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error saving ${key}:`, error);
    }
  };

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const addIncome = async (item) => {
    const newItem = { ...item, id: generateId() };
    const newIncome = [...income, newItem];
    setIncome(newIncome);
    await saveData('budgetmate_income', newIncome);
  };

  const addExpense = async (item) => {
    const newItem = { ...item, id: generateId() };
    const newExpenses = [...expenses, newItem];
    setExpenses(newExpenses);
    await saveData('budgetmate_expenses', newExpenses);
  };

  const addSavings = async (item) => {
    const newItem = { ...item, id: generateId() };
    const newSavings = [...savings, newItem];
    setSavings(newSavings);
    await saveData('budgetmate_savings', newSavings);
  };

  const addPautang = async (item) => {
    const newItem = { ...item, id: generateId() };
    const newPautang = [...pautang, newItem];
    setPautang(newPautang);
    await saveData('budgetmate_pautang', newPautang);
  };

  const addNote = async (item) => {
    const newItem = { ...item, id: generateId() };
    const newNotes = [...notes, newItem];
    setNotes(newNotes);
    await saveData('budgetmate_notes', newNotes);
  };

  const deleteIncome = async (id) => {
    const newIncome = income.filter(item => item.id !== id);
    setIncome(newIncome);
    await saveData('budgetmate_income', newIncome);
  };

  const deleteExpense = async (id) => {
    const newExpenses = expenses.filter(item => item.id !== id);
    setExpenses(newExpenses);
    await saveData('budgetmate_expenses', newExpenses);
  };

  const deleteSavings = async (id) => {
    const newSavings = savings.filter(item => item.id !== id);
    setSavings(newSavings);
    await saveData('budgetmate_savings', newSavings);
  };

  const deletePautang = async (id) => {
    const newPautang = pautang.filter(item => item.id !== id);
    setPautang(newPautang);
    await saveData('budgetmate_pautang', newPautang);
  };

  const deleteNote = async (id) => {
    const newNotes = notes.filter(item => item.id !== id);
    setNotes(newNotes);
    await saveData('budgetmate_notes', newNotes);
  };

  const getAvailableBalance = (cutoff) => {
    const totalIncome = income
      .filter(item => item.cutoff === cutoff)
      .reduce((sum, item) => sum + item.amount, 0);
    
    const totalExpenses = expenses
      .filter(item => item.cutoff === cutoff)
      .reduce((sum, item) => sum + item.amount, 0);
    
    return totalIncome - totalExpenses;
  };

  return (
    <FinanceContext.Provider value={{
      income,
      expenses,
      savings,
      pautang,
      notes,
      addIncome,
      addExpense,
      addSavings,
      addPautang,
      addNote,
      deleteIncome,
      deleteExpense,
      deleteSavings,
      deletePautang,
      deleteNote,
      getAvailableBalance,
    }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}