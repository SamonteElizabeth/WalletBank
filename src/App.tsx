import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { FinanceProvider } from './contexts/FinanceContext';
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';
import Income from './components/Income';
import Expenses from './components/Expenses';
import Savings from './components/Savings';
import Pautang from './components/Pautang';
import Notes from './components/Notes';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <FinanceProvider>
        <Router>
          <div className="mobile-container">
            <Routes>
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/income" element={<Income />} />
                  <Route path="/expenses" element={<Expenses />} />
                  <Route path="/savings" element={<Savings />} />
                  <Route path="/pautang" element={<Pautang />} />
                  <Route path="/notes" element={<Notes />} />
                </Route>
              </Route>
            </Routes>
          </div>
        </Router>
      </FinanceProvider>
    </AuthProvider>
  );
}

export default App;