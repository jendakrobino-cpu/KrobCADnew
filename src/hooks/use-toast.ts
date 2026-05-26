import { useState, useCallback } from 'react';

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'destructive';
}

let toastListeners: ((toasts: Toast[]) => void)[] = [];
let toasts: Toast[] = [];

const notify = () => {
  toastListeners.forEach((listener) => listener([...toasts]));
};

export const toast = (props: Omit<Toast, 'id'>) => {
  const id = Math.random().toString(36).substring(2, 9);
  const newToast: Toast = { id, ...props };
  toasts = [...toasts, newToast];
  notify();
  
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    notify();
  }, 3000);
};

export const useToast = () => {
  const showToast = useCallback((props: Omit<Toast, 'id'>) => {
    toast(props);
  }, []);
  
  return { toast: showToast };
};

export const useToastListener = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  useState(() => {
    const listener = (newToasts: Toast[]) => setToasts(newToasts);
    toastListeners.push(listener);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener);
    };
  });
  
  return toasts;
};
