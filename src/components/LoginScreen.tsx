import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Wallet } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen() {
  const [pin, setPin] = useState('');
  const [dots, setDots] = useState(['', '', '', '']);
  const [shake, setShake] = useState(false);
  const [isCreatingPin, setIsCreatingPin] = useState(false);
  const [confirmPin, setConfirmPin] = useState('');
  const [confirmDots, setConfirmDots] = useState(['', '', '', '']);
  const { login, createPin, isAuthenticated, hasPin } = useAuth();
  const navigate = useNavigate();

  // Navigate when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
    if (!hasPin) {
      setIsCreatingPin(true);
    }
  }, [isAuthenticated, navigate, hasPin]);

  const handleNumberPress = (num: string) => {
    if (isCreatingPin && confirmPin.length === 4) return;

    const currentPin = isCreatingPin && pin.length === 4 ? confirmPin : pin;
    const currentDots = isCreatingPin && pin.length === 4 ? confirmDots : dots;
    const setCurrentPin = isCreatingPin && pin.length === 4 ? setConfirmPin : setPin;
    const setCurrentDots = isCreatingPin && pin.length === 4 ? setConfirmDots : setDots;

    if (currentPin.length < 4) {
      const newPin = currentPin + num;
      setCurrentPin(newPin);

      const newDots = [...currentDots];
      newDots[currentPin.length] = '•';
      
      // Add click animation
      const tempDots = [...newDots];
      tempDots[currentPin.length] = '●';
      setCurrentDots(tempDots);
      
      // Revert to normal dot after animation
      setTimeout(() => {
        setCurrentDots(newDots);
      }, 150);

      if (newPin.length === 4) {
        setTimeout(() => {
          if (isCreatingPin) {
            if (pin.length === 4) {
              // Confirming PIN
              if (pin === newPin) {
                console.log('PINs match! Creating PIN...');
                createPin(pin);
                setIsCreatingPin(false);
                setPin('');
                setConfirmPin('');
                setDots(['', '', '', '']);
                setConfirmDots(['', '', '', '']);
                alert('PIN created successfully! You can now login.');
              } else {
                alert('PINs do not match. Please try again.');
                clearAll();
              }
            }
            // First PIN entry complete, now ask for confirmation
          } else {
            if (login(newPin)) {
              navigate('/dashboard');
            } else {
              shakePin();
              clearPin();
              alert('Invalid PIN. Please try again.');
            }
          }
        }, 100);
      }
    }
  };

  const shakePin = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const clearPin = () => {
    setPin('');
    setDots(['', '', '', '']);
  };

  const clearAll = () => {
    setPin('');
    setConfirmPin('');
    setDots(['', '', '', '']);
    setConfirmDots(['', '', '', '']);
  };

  const handleBackspace = () => {
    if (isCreatingPin && pin.length === 4 && confirmPin.length > 0) {
      const newPin = confirmPin.slice(0, -1);
      setConfirmPin(newPin);

      const newDots = [...confirmDots];
      newDots[confirmPin.length - 1] = '';
      setConfirmDots(newDots);
    } else if (pin.length > 0) {
      const newPin = pin.slice(0, -1);
      setPin(newPin);

      const newDots = [...dots];
      newDots[pin.length - 1] = '';
      setDots(newDots);
    }
  };

  const renderNumberPad = () => {
    const numbers = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['', '0', 'backspace'],
    ];

    return numbers.map((row, rowIndex) => (
      <div key={rowIndex} className="flex justify-center gap-4 mb-4">
        {row.map((num, colIndex) => (
          <button
            key={colIndex}
            className={`w-16 h-16 rounded-full bg-white shadow-lg flex items-center justify-center text-xl font-semibold text-gray-800 active:scale-95 transition-transform ${
              num === '' ? 'invisible' : 'hover:bg-gray-50'
            }`}
            onClick={() => {
              if (num === 'backspace') {
                handleBackspace();
              } else if (num !== '') {
                handleNumberPress(num);
              }
            }}
            disabled={num === ''}
          >
            {num === 'backspace' ? '←' : num}
          </button>
        ))}
      </div>
    ));
  };

  const getTitle = () => {
    if (isCreatingPin) {
      if (pin.length === 4) {
        return 'Confirm your PIN';
      }
      return 'Create your PIN';
    }
    return 'Enter your PIN';
  };

  const getCurrentDots = () => {
    if (isCreatingPin && pin.length === 4) {
      return confirmDots;
    }
    return dots;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 relative">
      {/* Wallet Icon */}
      <motion.div 
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
        className="mb-8"
      >
        <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-xl">
          <Wallet className="text-white" size={40} />
        </div>
      </motion.div>
      
      {/* PIN input section */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">BudgetMate</h1>
        <p className="text-gray-600">{getTitle()}</p>
      </div>

      <motion.div
        className="flex gap-6 mb-16"
        animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.5 }}
      >
        {getCurrentDots().map((dot, index) => (
          <motion.div
            key={index}
            className="w-5 h-5 rounded-full border-2 border-gray-300 bg-white flex items-center justify-center transition-all duration-150"
            animate={dot === '●' ? { scale: 1.3, backgroundColor: '#3b82f6' } : { scale: 1, backgroundColor: '#ffffff' }}
          >
            <span className={`text-2xl transition-colors duration-150 ${dot === '●' ? 'text-white' : 'text-gray-800'}`}>
              {dot === '●' ? '•' : dot}
            </span>
          </motion.div>
        ))}
      </motion.div>

      <div className="mb-8">{renderNumberPad()}</div>
    </div>
  );
}
