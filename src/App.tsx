/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet, 
  Scan, 
  Send, 
  History, 
  Wifi, 
  WifiOff, 
  CheckCircle2, 
  ArrowRight, 
  Fingerprint,
  CreditCard,
  Plus,
  User,
  LogOut,
  AlertCircle
} from 'lucide-react';

// --- Types ---
interface Transaction {
  id: string;
  merchantName: string;
  amount: number;
  timestamp: number;
  status: 'Completed' | 'Pending';
}

// --- Mock Data & Utils ---
const generateTxnId = () => `TXN${Math.floor(Math.random() * 1000000)}`;

export default function App() {
  const [screen, setScreen] = useState<'splash' | 'login' | 'signup' | 'dashboard' | 'payment' | 'history'>('splash');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 'TXN882931', merchantName: 'Starbucks Coffee', amount: 450, timestamp: Date.now() - 3600000, status: 'Completed' },
    { id: 'TXN112094', merchantName: 'Amazon India', amount: 1299, timestamp: Date.now() - 86400000, status: 'Completed' },
    { id: 'TXN443210', merchantName: 'Shell Petrol', amount: 2500, timestamp: Date.now() - 172800000, status: 'Pending' }
  ]);
  const [balance, setBalance] = useState(5240.50);
  const [user, setUser] = useState<{name: string, email: string} | null>(null);

  // Sync Logic Simulation
  useEffect(() => {
    const handleStatusChange = () => {
      setIsOnline(navigator.onLine);
      if (navigator.onLine) {
        syncOfflineTransactions();
      }
    };

    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);

    // Initial Splash Timer
    const timer = setTimeout(() => setScreen('login'), 3000);

    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
      clearTimeout(timer);
    };
  }, []);

  const syncOfflineTransactions = () => {
    setTransactions(prev => prev.map(t => ({ ...t, status: 'Completed' })));
  };

  const handlePayment = (merchant: string, amount: number) => {
    const newTxn: Transaction = {
      id: generateTxnId(),
      merchantName: merchant,
      amount: amount,
      timestamp: Date.now(),
      status: isOnline ? 'Completed' : 'Pending'
    };
    
    setTransactions([newTxn, ...transactions]);
    setBalance(prev => prev - amount);
    setScreen('dashboard');
  };

  // --- UI Components ---

  const SplashScreen = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 flex flex-col items-center justify-center text-white"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1 }}
        className="text-center"
      >
        <div className="w-24 h-24 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center mb-6 mx-auto shadow-2xl border border-white/30">
          <Wallet size={48} className="text-white" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Hybrid Pay</h1>
        <p className="mt-2 text-blue-100/80 font-medium">Smart Payment System</p>
      </motion.div>
    </motion.div>
  );

  const LoginScreen = () => (
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      className="min-h-screen bg-slate-50 p-6 flex flex-col"
    >
      <div className="mt-12 mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Welcome Back</h2>
        <p className="text-slate-500">Sign in to continue</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-semibold text-slate-700">Email</label>
          <input 
            type="email" 
            placeholder="example@mail.com"
            className="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-semibold text-slate-700">Password</label>
          <input 
            type="password" 
            placeholder="••••••••"
            className="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>
      </div>

      <button 
        onClick={() => {
          setUser({ name: 'John Doe', email: 'john@example.com' });
          setScreen('dashboard');
        }}
        className="mt-8 w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-200 active:scale-95 transition-transform"
      >
        Login
      </button>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button className="p-4 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50">
          <Fingerprint size={24} />
        </button>
        <p className="text-sm text-slate-500">Use Biometrics</p>
      </div>

      <div className="mt-auto text-center pb-8">
        <p className="text-slate-600">
          Don't have an account? 
          <button onClick={() => setScreen('signup')} className="ml-1 text-blue-600 font-bold">Sign Up</button>
        </p>
      </div>
    </motion.div>
  );

  const Dashboard = () => (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-slate-50 pb-24"
    >
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-800 p-6 pt-12 rounded-b-[40px] shadow-xl">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <User className="text-white" size={20} />
            </div>
            <div>
              <p className="text-blue-100 text-xs">Good Morning,</p>
              <h3 className="text-white font-bold">{user?.name}</h3>
            </div>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full backdrop-blur-md ${isOnline ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
            <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
            <span className="text-xs font-bold">{isOnline ? 'Online' : 'Offline'}</span>
          </div>
        </div>

        {/* Balance Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl text-white">
          <p className="text-blue-100/70 text-sm mb-1">Total Balance</p>
          <h2 className="text-4xl font-bold mb-4">₹{balance.toLocaleString()}</h2>
          <div className="flex gap-4">
            <button className="flex-1 bg-white text-blue-700 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
              <Plus size={16} /> Add Money
            </button>
            <button className="flex-1 bg-white/20 text-white py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2">
              <CreditCard size={16} /> Manage
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-6 -mt-8">
        <div className="grid grid-cols-4 gap-4">
          {[
            { icon: Scan, label: 'Scan', color: 'bg-blue-100 text-blue-600', screen: 'payment' },
            { icon: Send, label: 'Send', color: 'bg-purple-100 text-purple-600', screen: 'payment' },
            { icon: WifiOff, label: 'Offline', color: 'bg-orange-100 text-orange-600', screen: 'payment' },
            { icon: History, label: 'History', color: 'bg-emerald-100 text-emerald-600', screen: 'history' },
          ].map((action, i) => (
            <button 
              key={i}
              onClick={() => setScreen(action.screen as any)}
              className="flex flex-col items-center gap-2"
            >
              <div className={`w-14 h-14 ${action.color} rounded-2xl flex items-center justify-center shadow-sm active:scale-90 transition-transform`}>
                <action.icon size={24} />
              </div>
              <span className="text-xs font-semibold text-slate-600">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="px-6 mt-4">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-bold text-slate-800">Recent Transactions</h4>
          <button onClick={() => setScreen('history')} className="text-blue-600 text-sm font-bold">See All</button>
        </div>
        
        <div className="space-y-3">
          {transactions.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center">
              <p className="text-slate-400 text-sm">No transactions yet</p>
            </div>
          ) : (
            transactions.slice(0, 3).map((txn) => (
              <div key={txn.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
                    <ArrowRight className="text-slate-400" size={18} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{txn.merchantName}</p>
                    <p className="text-slate-400 text-[10px]">{new Date(txn.timestamp).toLocaleTimeString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900 text-sm">-₹{txn.amount}</p>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${txn.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'}`}>
                    {txn.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-4 flex justify-around items-center">
        <button className="text-blue-600 flex flex-col items-center gap-1">
          <Wallet size={20} />
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button className="text-slate-400 flex flex-col items-center gap-1">
          <CreditCard size={20} />
          <span className="text-[10px] font-bold">Cards</span>
        </button>
        <button className="text-slate-400 flex flex-col items-center gap-1">
          <User size={20} />
          <span className="text-[10px] font-bold">Profile</span>
        </button>
      </div>
    </motion.div>
  );

  const PaymentScreen = () => {
    const [merchant, setMerchant] = useState('');
    const [amount, setAmount] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    const handlePay = () => {
      if (!merchant || !amount) return;
      setShowSuccess(true);
      setTimeout(() => {
        handlePayment(merchant, parseFloat(amount));
      }, 2000);
    };

    if (showSuccess) {
      return (
        <div className="fixed inset-0 bg-white flex flex-col items-center justify-center p-6 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6"
          >
            <CheckCircle2 size={48} />
          </motion.div>
          <h2 className="text-2xl font-bold text-slate-900">Payment Successful</h2>
          <p className="text-slate-500 mt-2">Transaction ID: {generateTxnId()}</p>
          {!isOnline && (
            <div className="mt-4 p-3 bg-orange-50 text-orange-700 rounded-xl flex items-center gap-2 text-sm">
              <AlertCircle size={16} />
              Stored offline. Will sync when online.
            </div>
          )}
        </div>
      );
    }

    return (
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        className="min-h-screen bg-slate-50 p-6"
      >
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => setScreen('dashboard')} className="p-2 bg-white rounded-xl shadow-sm">
            <ArrowRight className="rotate-180" size={20} />
          </button>
          <h2 className="text-xl font-bold">Make Payment</h2>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600">Merchant Name</label>
            <input 
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="Enter merchant name"
              className="w-full p-4 bg-slate-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600">Amount (₹)</label>
            <input 
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full p-4 bg-slate-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 text-2xl font-bold"
            />
          </div>

          <button 
            onClick={handlePay}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg active:scale-95 transition-transform mt-4"
          >
            Pay Now
          </button>
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-2xl flex items-start gap-3">
          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
            <Wifi size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-blue-900">Hybrid Mode Active</p>
            <p className="text-xs text-blue-700/70 mt-0.5">Payments work even without internet. We'll sync automatically later.</p>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen shadow-2xl relative overflow-hidden font-sans">
      <AnimatePresence mode="wait">
        {screen === 'splash' && <SplashScreen key="splash" />}
        {screen === 'login' && <LoginScreen key="login" />}
        {screen === 'dashboard' && <Dashboard key="dashboard" />}
        {screen === 'payment' && <PaymentScreen key="payment" />}
      </AnimatePresence>
    </div>
  );
}
