import { createContext, useContext, useState, ReactNode } from 'react';
import { useEffect, useCallback } from 'react';

export interface IncomeItem {
  id: string;
  source: string;
  amount: number;
  date: string;
  notes: string;
  cutoff: '1st' | '2nd';
  fromSavings?: boolean;
  savingsGoalId?: string;
}

export interface ExpenseItem {
  id: string;
  name: string;
  category: string;
  amount: number;
  date: string;
  notes: string;
  cutoff: '1st' | '2nd';
  fromSavings?: boolean;
  savingsGoalId?: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  notes: string;
}

export interface PautangItem {
  id: string;
  name: string;
  amount: number;
  date: string;
  dueDate: string;
  status: 'Unpaid' | 'Partial' | 'Paid';
  notes: string;
  type: 'Lent' | 'Borrowed';
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  category: string;
  date: string;
  tags: string;
  archived?: boolean;
}

interface FinanceContextType {
  income: IncomeItem[];
  expenses: ExpenseItem[];
  savings: SavingsGoal[];
  pautang: PautangItem[];
  notes: NoteItem[];
  addIncome: (item: Omit<IncomeItem, 'id'>) => void;
  addExpense: (item: Omit<ExpenseItem, 'id'>) => void;
  addSavings: (item: Omit<SavingsGoal, 'id'>) => void;
  addPautang: (item: Omit<PautangItem, 'id'>) => void;
  addNote: (item: Omit<NoteItem, 'id'>) => void;
  updateSavings: (id: string, item: Partial<SavingsGoal>) => void;
  updatePautang: (id: string, item: Partial<PautangItem>) => void;
  updateNote: (id: string, item: Partial<NoteItem>) => void;
  deleteIncome: (id: string) => void;
  deleteExpense: (id: string) => void;
  deleteSavings: (id: string) => void;
  deletePautang: (id: string) => void;
  deleteNote: (id: string) => void;
  archiveNote: (id: string) => void;
  unarchiveNote: (id: string) => void;
  getAvailableBalance: (cutoff: '1st' | '2nd') => number;
  getFilteredData(type: 'income', month?: string, year?: string): IncomeItem[];
  getFilteredData(type: 'expenses', month?: string, year?: string): ExpenseItem[];
  getFilteredData(type: 'savings', month?: string, year?: string): SavingsGoal[];
  getFilteredData(type: 'pautang', month?: string, year?: string): PautangItem[];
  getFilteredData(type: 'notes', month?: string, year?: string): NoteItem[];
  getAvailableMonths: () => string[];
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

interface FinanceProviderProps {
  children: ReactNode;
}

export function FinanceProvider({ children }: FinanceProviderProps) {
  // Enhanced data loading with error handling
  const loadData = useCallback((key: string, defaultValue: any[]) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch (error) {
      console.error(`Error loading ${key}:`, error);
      return defaultValue;
    }
  }, []);

  // Enhanced data saving with error handling
  const saveData = useCallback((key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      // Optional: Show save confirmation
      console.log(`${key} saved successfully`);
    } catch (error) {
      console.error(`Error saving ${key}:`, error);
      alert(`Failed to save ${key}. Please try again.`);
    }
  }, []);

  const [income, setIncome] = useState<IncomeItem[]>(() => {
    return loadData('budgetmate_income', []);
  });
  const [expenses, setExpenses] = useState<ExpenseItem[]>(() => {
    return loadData('budgetmate_expenses', []);
  });
  const [savings, setSavings] = useState<SavingsGoal[]>(() => {
    return loadData('budgetmate_savings', []);
  });
  const [pautang, setPautang] = useState<PautangItem[]>(() => {
    return loadData('budgetmate_pautang', []);
  });
  const [notes, setNotes] = useState<NoteItem[]>(() => {
    return loadData('budgetmate_notes', []);
  });

  // Save data to localStorage whenever state changes
  useEffect(() => {
    saveData('budgetmate_income', income);
  }, [income]);

  useEffect(() => {
    saveData('budgetmate_expenses', expenses);
  }, [expenses]);

  useEffect(() => {
    saveData('budgetmate_savings', savings);
  }, [savings]);

  useEffect(() => {
    saveData('budgetmate_pautang', pautang);
  }, [pautang]);

  useEffect(() => {
    saveData('budgetmate_notes', notes);
  }, [notes]);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const getAvailableBalance = (cutoff: '1st' | '2nd') => {
    const totalIncome = income
      .filter(item => item.cutoff === cutoff)
      .reduce((sum, item) => sum + item.amount, 0);
    
    const totalExpenses = expenses
      .filter(item => item.cutoff === cutoff)
      .reduce((sum, item) => sum + item.amount, 0);
    
    return totalIncome - totalExpenses;
  };

  const getFilteredData = (type: 'income' | 'expenses' | 'savings' | 'pautang' | 'notes', month?: string, year?: string) => {
    let data: IncomeItem[] | ExpenseItem[] | SavingsGoal[] | PautangItem[] | NoteItem[] = [];
    
    switch (type) {
      case 'income':
        data = income as IncomeItem[];
        break;
      case 'expenses':
        data = expenses as ExpenseItem[];
        break;
      case 'savings':
        return savings as SavingsGoal[]; // Savings don't have dates, return all
      case 'pautang':
        data = pautang as PautangItem[];
        break;
      case 'notes':
        data = notes as NoteItem[];
        break;
    }
    
    if (!month || !year) return data as any;
    
    return (data as any[]).filter(item => {
      const itemDate = new Date(item.date);
      const itemMonth = (itemDate.getMonth() + 1).toString().padStart(2, '0');
      const itemYear = itemDate.getFullYear().toString();
      return itemMonth === month && itemYear === year;
    }) as any;
  };

  const getAvailableMonths = () => {
    const allDates = [
      ...income.map(item => item.date),
      ...expenses.map(item => item.date),
      ...pautang.map(item => item.date),
      ...notes.map(item => item.date)
    ];
    
    const months = new Set<string>();
    allDates.forEach(date => {
      const d = new Date(date);
      const monthYear = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      months.add(monthYear);
    });
    
    return Array.from(months).sort().reverse();
  };
  const addIncome = (item: Omit<IncomeItem, 'id'>) => {
    // Just add the income without deducting from savings
    // Savings will be deducted only when expenses are paid from savings
    setIncome(prev => [...prev, { ...item, id: generateId() }]);
  };

  const addExpense = (item: Omit<ExpenseItem, 'id'>) => {
    // If expense is from savings, deduct from the savings goal
    if (item.fromSavings && item.savingsGoalId) {
      const savingsGoal = savings.find(goal => goal.id === item.savingsGoalId);
      if (savingsGoal) {
        if (savingsGoal.savedAmount < item.amount) {
          throw new Error(`Insufficient savings! Available: ₱${savingsGoal.savedAmount.toLocaleString()}`);
        }
        
        // Deduct from savings
        setSavings(prev => 
          prev.map(goal => 
            goal.id === item.savingsGoalId 
              ? { ...goal, savedAmount: goal.savedAmount - item.amount }
              : goal
          )
        );
      }
    } else {
      // Check balance only if not from savings
      const currentBalance = getAvailableBalance(item.cutoff);
      
      if (currentBalance < item.amount) {
        const deficit = item.amount - currentBalance;
        throw new Error(`Insufficient balance! You need ₱${deficit.toLocaleString()} more in ${item.cutoff} cut-off.`);
      }
    }
    
    setExpenses(prev => [...prev, { ...item, id: generateId() }]);
  };

  const addSavings = (item: Omit<SavingsGoal, 'id'>) => {
    setSavings(prev => [...prev, { ...item, id: generateId() }]);
  };

  const addPautang = (item: Omit<PautangItem, 'id'>) => {
    setPautang(prev => [...prev, { ...item, id: generateId() }]);
  };

  const addNote = (item: Omit<NoteItem, 'id'>) => {
    setNotes(prev => [...prev, { ...item, id: generateId() }]);
  };

  const updateSavings = (id: string, updatedItem: Partial<SavingsGoal>) => {
    setSavings(prev => 
      prev.map(item => item.id === id ? { ...item, ...updatedItem } : item)
    );
  };

  const updatePautang = (id: string, updatedItem: Partial<PautangItem>) => {
    setPautang(prev => 
      prev.map(item => item.id === id ? { ...item, ...updatedItem } : item)
    );
  };

  const updateNote = (id: string, updatedItem: Partial<NoteItem>) => {
    setNotes(prev => 
      prev.map(item => item.id === id ? { ...item, ...updatedItem } : item)
    );
  };

  const deleteIncome = (id: string) => {
    setIncome(prev => prev.filter(item => item.id !== id));
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(item => item.id !== id));
  };

  const deleteSavings = (id: string) => {
    setSavings(prev => prev.filter(item => item.id !== id));
  };

  const deletePautang = (id: string) => {
    setPautang(prev => prev.filter(item => item.id !== id));
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(item => item.id !== id));
  };

  const archiveNote = (id: string) => {
    setNotes(prev => 
      prev.map(item => item.id === id ? { ...item, archived: true } : item)
    );
  };

  const unarchiveNote = (id: string) => {
    setNotes(prev => 
      prev.map(item => item.id === id ? { ...item, archived: false } : item)
    );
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
      updateSavings,
      updatePautang,
      updateNote,
      deleteIncome,
      deleteExpense,
      deleteSavings,
      deletePautang,
      deleteNote,
      archiveNote,
      unarchiveNote,
      getAvailableBalance,
      getFilteredData,
      getAvailableMonths,
    }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}