import { NavLink } from 'react-router-dom';
import { Home, DollarSign, TrendingDown, PiggyBank, HeartHandshake as Handshake, BookOpen } from 'lucide-react';

const navItems = [
  { path: '/dashboard', icon: Home, label: 'Dashboard' },
  { path: '/income', icon: DollarSign, label: 'Income' }, 
  { path: '/expenses', icon: TrendingDown, label: 'Expenses' },
  { path: '/savings', icon: PiggyBank, label: 'Savings' },
  { path: '/pautang', icon: Handshake, label: 'Pautang' },
  { path: '/notes', icon: BookOpen, label: 'Notes' },
];

export default function BottomNavigation() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 max-w-md mx-auto no-select" style={{ paddingBottom: 'max(8px, env(safe-area-inset-bottom))' }}>
      <div className="flex justify-around">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex flex-col items-center py-2 px-3 rounded-lg transition-colors touch-button ${
                isActive
                  ? 'text-primary-600 bg-primary-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`
            }
          >
            <Icon size={20} />
            <span className="text-xs mt-1 font-medium">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}