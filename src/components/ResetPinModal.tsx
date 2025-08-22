import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

interface ResetPinModalProps {
  onClose: () => void;
}

export default function ResetPinModal({ onClose }: ResetPinModalProps) {
  const { login, createPin } = useAuth();

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  const handleReset = () => {
    if (newPin.length !== 4 || confirmPin.length !== 4) {
      setError('PIN must be 4 digits');
      return;
    }
    if (newPin !== confirmPin) {
      setError('New PIN and confirm PIN do not match');
      return;
    }
    if (!login(currentPin)) {
      setError('Current PIN is incorrect');
      return;
    }
    createPin(newPin);
    alert('PIN reset successfully!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-xl p-5 max-w-sm w-full shadow-lg"
      >
        <h2 className="text-xl font-semibold mb-4 text-center">Reset PIN</h2>

        <input
          type="password"
          placeholder="Current PIN"
          maxLength={4}
          value={currentPin}
          onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ''))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 text-center text-lg"
          autoFocus
        />

        <input
          type="password"
          placeholder="New PIN"
          maxLength={4}
          value={newPin}
          onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 text-center text-lg"
        />

        <input
          type="password"
          placeholder="Confirm New PIN"
          maxLength={4}
          value={confirmPin}
          onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 text-center text-lg"
        />

        {error && <p className="text-red-600 mb-3 text-center text-sm">{error}</p>}

        <div className="flex justify-between gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-gray-300 rounded-lg hover:bg-gray-400 transition text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleReset}
            className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm"
          >
            Reset PIN
          </button>
        </div>
      </motion.div>
    </div>
  );
}
