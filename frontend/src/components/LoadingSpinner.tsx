import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  fullPage?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label = 'Loading...',
  fullPage = false
}) => {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 text-slate-400 ${
        fullPage ? 'min-h-[60vh]' : 'py-12'
      }`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
};
