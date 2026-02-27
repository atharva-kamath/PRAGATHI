import React, { useEffect } from 'react';
import { Award, CheckCircle2, XCircle, Info } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info' | 'reward';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type = 'info', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (type) {
      case 'reward': return <Award className="w-6 h-6 text-yellow-400" />;
      case 'success': return <CheckCircle2 className="w-6 h-6 text-green-400" />;
      case 'error': return <XCircle className="w-6 h-6 text-red-400" />;
      default: return <Info className="w-6 h-6 text-blue-400" />;
    }
  };

  const getStyles = () => {
      switch (type) {
          case 'reward': return 'border-yellow-500/50 bg-surface-900 shadow-[0_0_20px_rgba(234,179,8,0.2)]';
          case 'error': return 'border-red-500/50 bg-surface-900';
          default: return 'border-surface-700 bg-surface-900';
      }
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-4 p-4 rounded-xl border ${getStyles()} shadow-2xl animate-slide-up max-w-sm w-full`}>
      <div className={`p-2 rounded-full bg-surface-800 ${type === 'reward' ? 'animate-bounce' : ''}`}>
        {getIcon()}
      </div>
      <div>
        <p className={`font-bold ${type === 'reward' ? 'text-yellow-400' : 'text-white'}`}>
            {type === 'reward' ? 'Reward Earned!' : 'Notification'}
        </p>
        <p className="text-sm text-slate-300">{message}</p>
      </div>
      <button onClick={onClose} className="ml-auto text-slate-500 hover:text-white">
        <XCircle className="w-5 h-5" />
      </button>
    </div>
  );
};

export default Toast;