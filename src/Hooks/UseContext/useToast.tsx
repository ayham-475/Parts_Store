  'use client';

  import React, {
    createContext,
    useContext,
    useState,
    useCallback,
    useMemo,
    useRef,
    useEffect,
  } from 'react';
  import ModernToast from '../../Components/shared/ModernToast';

  export type ToastType = 'success' | 'error' | 'warning' | 'info';

  export interface ToastItem {
    id: string;
    type: ToastType;
    message: string;
    title?: string;
    duration: number;
  }

  interface ToastActions {
    success: (message: string, title?: string, duration?: number) => string;
    error: (message: string, title?: string, duration?: number) => string;
    warning: (message: string, title?: string, duration?: number) => string;
    info: (message: string, title?: string, duration?: number) => string;
    dismiss: (id: string) => void;
  }

  interface ToastContextValue {
    toast: ToastActions;
    showHideToast: (message: string, type?: ToastType) => void;
  }

  export const ToastContext = createContext<ToastContextValue | null>(null);

  export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

    const dismissToast = useCallback((id: string) => {
      if (timersRef.current[id]) {
        clearTimeout(timersRef.current[id]);
        delete timersRef.current[id];
      }
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const addToast = useCallback(
      (
        type: ToastType,
        message: string,
        title = '',
        duration = 700
      ): string => {
        const id = `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
        const newToast: ToastItem = { id, type, message, title, duration };

        setToasts((prev) => {
          // إذا تجاوز العدد 4 إشعارات، نلغي مؤقت الإشعار الأقدم المحذوف
          if (prev.length >= 4) {
            const oldest = prev[0];
            if (oldest && timersRef.current[oldest.id]) {
              clearTimeout(timersRef.current[oldest.id]);
              delete timersRef.current[oldest.id];
            }
          }
          return [...prev.slice(-3), newToast];
        });

        timersRef.current[id] = setTimeout(() => {
          dismissToast(id);
        }, duration);

        return id;
      },
      [dismissToast]
    );

    // دالة متوافقة تماماً مع الاستدعاءات القديمة (بديل MySnakbar)
    const showHideToast = useCallback(
      (message: string, type: ToastType = 'success') => {
        addToast(type, message);
      },
      [addToast]
    );

    // تنظيف جميع المؤقتات عند إغلاق التطبيق
    useEffect(() => {
      const timers = timersRef.current;
      return () => {
        Object.values(timers).forEach(clearTimeout);
      };
    }, []);

    const toast = useMemo<ToastActions>(
      () => ({
        success: (msg, title, duration) =>
          addToast('success', msg, title, duration),
        error: (msg, title, duration) => addToast('error', msg, title, duration),
        warning: (msg, title, duration) =>
          addToast('warning', msg, title, duration),
        info: (msg, title, duration) => addToast('info', msg, title, duration),
        dismiss: dismissToast,
      }),
      [addToast, dismissToast]
    );

    const contextValue = useMemo(
      () => ({ toast, showHideToast }),
      [toast, showHideToast]
    );

    return (
      <ToastContext.Provider value={contextValue}>
        {children}
        <ModernToast toasts={toasts} onDismiss={dismissToast} />
      </ToastContext.Provider>
    );
  }

  export function useToast(): ToastContextValue {
    const context = useContext(ToastContext);
    if (!context) {
      return {
        toast: {
          success: (m) => {
            console.log('Toast success:', m);
            return '';
          },
          error: (m) => {
            console.error('Toast error:', m);
            return '';
          },
          warning: (m) => {
            console.warn('Toast warning:', m);
            return '';
          },
          info: (m) => {
            console.info('Toast info:', m);
            return '';
          },
          dismiss: () => {},
        },
        showHideToast: (m) => console.log('Toast:', m),
      };
    }
    return context;
  }


