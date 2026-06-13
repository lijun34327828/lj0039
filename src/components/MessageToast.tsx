import { useFileStore } from '@/store/useFileStore';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

export function MessageToast() {
  const { message, messageType } = useFileStore();

  if (!message) return null;

  const bgColor = {
    success: 'bg-green-900/90 border-green-500',
    error: 'bg-red-900/90 border-red-500',
    info: 'bg-primary-600/90 border-primary-400',
  }[messageType || 'info'];

  const Icon = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
  }[messageType || 'info'];

  const textColor = {
    success: 'text-green-100',
    error: 'text-red-100',
    info: 'text-primary-100',
  }[messageType || 'info'];

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-up">
      <div className={`card ${bgColor} border-2 px-4 py-3 flex items-center gap-3 min-w-72`}>
        <Icon className={`w-5 h-5 ${textColor} flex-shrink-0`} />
        <span className={`font-mono text-sm ${textColor}`}>{message}</span>
      </div>
    </div>
  );
}
