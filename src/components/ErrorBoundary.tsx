import React, { useState, useEffect, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
}

export function ErrorBoundary({ children }: Props) {
  const [errorState, setErrorState] = useState<{ hasError: boolean; error: Error | null }>({
    hasError: false,
    error: null
  });

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      setErrorState({ hasError: true, error: event.error });
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (errorState.hasError) {
    let errorMessage = "Something went wrong.";
    try {
      const parsed = JSON.parse(errorState.error?.message || "");
      if (parsed.error && parsed.operationType) {
        errorMessage = `Firestore ${parsed.operationType} error: ${parsed.error}`;
      }
    } catch (e) {
      errorMessage = errorState.error?.message || errorMessage;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center border border-red-100">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-6">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Error</h2>
          <p className="text-gray-600 mb-8">{errorMessage}</p>
          <Button 
            onClick={() => window.location.reload()}
            className="w-full bg-gray-900 hover:bg-gray-800 text-white"
          >
            Reload Application
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
