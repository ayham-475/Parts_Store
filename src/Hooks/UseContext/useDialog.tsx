'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import ModernDialog, {
  DialogOptions,
  DialogVariant,
} from '../../Components/shared/ModernDialog';

interface DialogActions {
  /** فتح نافذة تأكيد مخصصة بالكامل */
  confirm: (options: DialogOptions) => Promise<boolean>;
  /** اختصار للعمليات الحساسة كالحذف والإلغاء */
  danger: (
    message: string,
    title?: string,
    extra?: Partial<Omit<DialogOptions, 'title' | 'message' | 'variant'>>
  ) => Promise<boolean>;
  /** اختصار للتنبيهات التشغيلية والمالية */
  warning: (
    message: string,
    title?: string,
    extra?: Partial<Omit<DialogOptions, 'title' | 'message' | 'variant'>>
  ) => Promise<boolean>;
  /** نافذة إعلامية بزر واحد (بديل window.alert) */
  alert: (
    message: string,
    title?: string,
    variant?: DialogVariant
  ) => Promise<void>;
  close: () => void;
}

const DialogContext = createContext<DialogActions | null>(null);

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<DialogOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const closeWithResult = useCallback((result: boolean) => {
    setIsOpen(false);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  }, []);

  const confirm = useCallback((opts: DialogOptions): Promise<boolean> => {
    // إذا كان هناك دايالوق مفتوح مسبقاً نغلقه بأمان
    if (resolverRef.current) {
      resolverRef.current(false);
    }

    setOptions(opts);
    setIsOpen(true);

    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const danger = useCallback(
    (
      message: string,
      title = 'تأكيد إجراء الحذف',
      extra?: Partial<Omit<DialogOptions, 'title' | 'message' | 'variant'>>
    ) =>
      confirm({
        title,
        message,
        variant: 'danger',
        confirmText: 'نعم، احذف نهائياً',
        cancelText: 'تراجع',
        ...extra,
      }),
    [confirm]
  );

  const warning = useCallback(
    (
      message: string,
      title = 'تنبيه تشغيلي',
      extra?: Partial<Omit<DialogOptions, 'title' | 'message' | 'variant'>>
    ) =>
      confirm({
        title,
        message,
        variant: 'warning',
        confirmText: 'موافق، متابعة',
        cancelText: 'إلغاء',
        ...extra,
      }),
    [confirm]
  );

  const alert = useCallback(
    async (
      message: string,
      title = 'تنويه',
      variant: DialogVariant = 'brand'
    ): Promise<void> => {
      await confirm({
        title,
        message,
        variant,
        confirmText: 'حسناً، فهمت',
        hideCancel: true,
      });
    },
    [confirm]
  );

  const close = useCallback(() => closeWithResult(false), [closeWithResult]);

  const actions = useMemo<DialogActions>(
    () => ({ confirm, danger, warning, alert, close }),
    [confirm, danger, warning, alert, close]
  );

  return (
    <DialogContext.Provider value={actions}>
      {children}
      <ModernDialog
        isOpen={isOpen}
        options={options}
        onConfirm={() => closeWithResult(true)}
        onCancel={() => closeWithResult(false)}
      />
    </DialogContext.Provider>
  );
}

export function useDialog(): DialogActions {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('يجب استخدام useDialog داخل DialogProvider');
  }
  return context;
}