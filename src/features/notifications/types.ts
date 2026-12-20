export type NotificationType = 'rfq' | 'order' | 'inventory' | 'financial' | 'return';

export interface MerchantNotification {
  id: string;
  type: NotificationType;
  isRead: boolean;
  statusText: string;
  title: string;
  body: string;
  time: string;
  actionText: string;
}