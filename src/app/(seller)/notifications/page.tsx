'use client';

import React, { useState, useMemo } from 'react';
import { MerchantNotification } from '../../../features/notifications/types';
import { NotificationHeader } from '../../../features/notifications/components//NotificationHeader';
import { NotificationFilters } from '../../../features/notifications/components//NotificationFilters';
import { NotificationItem } from '../../../features/notifications/components//NotificationItem';

// --- بيانات وهمية تحاكي واجهة التاجر ---
const MOCK_NOTIFICATIONS: MerchantNotification[] = [
  { id: '1', type: 'rfq', isRead: false, statusText: 'عرض جديد', title: 'لديك 3 عروض أسعار جديدة على طلب القطعة (#REQ-504)', body: 'قدّم "مركز العريفي" ومتجران آخران عروض أسعار لـ (كمبروسر مكيف + رديتر كامري 2018) تبدأ من 118,000 YER.', time: 'منذ 5 دقائق • طلب عاجل • تم إرسال تنبيه SMS لمدير المشتريات', actionText: 'مقارنة واختيار العرض' },
  { id: '2', type: 'inventory', isRead: true, statusText: 'تحديث بلاغ', title: 'يوجد تحديث على بلاغ عدم مطابقة الفيش في الطلب (#ORD-2079)', body: 'وافقت "مؤسسة الأمانة لقطع الغيار" على استرجاع (طرمبة الوقود) واستبدالها أو إعادة كامل المبلغ نظراً لسلامة الختم السري.', time: 'منذ 45 دقيقة • بانتظار تسليم القطعة للمندوب', actionText: 'تفاصيل البلاغ والإرجاع' },
  { id: '3', type: 'rfq', isRead: false, statusText: 'عرض جديد', title: 'لديك 3 عروض أسعار جديدة على طلب القطعة (#REQ-504)', body: 'قدّم "مركز العريفي" ومتجران آخران عروض أسعار لـ (كمبروسر مكيف + رديتر كامري 2018) تبدأ من 118,000 YER.', time: 'منذ 5 دقائق • طلب عاجل • تم إرسال تنبيه SMS لمدير المشتريات', actionText: 'مقارنة واختيار العرض' },
  { id: '4', type: 'order', isRead: false, statusText: 'في الطريق إليك', title: 'طلبك (#ORD-2089) خرج للتوصيل إلى موقع الورشة', body: 'سلّم "مركز العريفي لقطع الغيار" القطع لمندوب التوصيل بعد فحصها ووضع الختم السري. الوصول المتوقع: 11:30 صباحاً.', time: 'منذ 20 دقيقة • مرتبط بالطلب الرئيسي (#PR-902) • عنوان التسليم: شارع المقالح', actionText: 'تتبع وتأكيد الاستلام' },
  { id: '5', type: 'rfq', isRead: false, statusText: 'عرض جديد', title: 'لديك 3 عروض أسعار جديدة على طلب القطعة (#REQ-504)', body: 'قدّم "مركز العريفي" ومتجران آخران عروض أسعار لـ (كمبروسر مكيف + رديتر كامري 2018) تبدأ من 118,000 YER.', time: 'منذ 5 دقائق • طلب عاجل • تم إرسال تنبيه SMS لمدير المشتريات', actionText: 'مقارنة واختيار العرض' },
  { id: '6', type: 'rfq', isRead: false, statusText: 'عرض جديد', title: 'لديك 3 عروض أسعار جديدة على طلب القطعة (#REQ-504)', body: 'قدّم "مركز العريفي" ومتجران آخران عروض أسعار لـ (كمبروسر مكيف + رديتر كامري 2018) تبدأ من 118,000 YER.', time: 'منذ 5 دقائق • طلب عاجل • تم إرسال تنبيه SMS لمدير المشتريات', actionText: 'مقارنة واختيار العرض' },
];

export default function MerchantNotificationCenter() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<MerchantNotification[]>(MOCK_NOTIFICATIONS);

  // حساب غير المقروء
  const unreadCount = notifications.filter(n => !n.isRead).length;

  // الإجراءات
  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // الفلترة الذكية
  const filteredNotifications = useMemo(() => {
    return notifications.filter(notif => {
      const matchTab = activeTab === 'all' || notif.type === activeTab;
      const matchSearch = notif.title.includes(searchQuery) || notif.body.includes(searchQuery);
      return matchTab && matchSearch;
    });
  }, [notifications, activeTab, searchQuery]);

  return (
<>
      {/* الحاوية الرئيسية مع تقييد الارتفاع للسماح بالسكرول الداخلي */}
      <div className="max-w-[1200px] mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[calc(100vh-4rem)]">
        
        <NotificationHeader 
          unreadCount={unreadCount} 
          onMarkAllAsRead={handleMarkAllAsRead} 
        />
        
        <NotificationFilters 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* 
          منطقة السكرول المخفي باحترافية:
          [&::-webkit-scrollbar]:hidden = يخفي السكرول في Chrome/Safari/Edge
          [-ms-overflow-style:none] = يخفيه في IE/Edge القديم
          [scrollbar-width:none] = يخفيه في Firefox
        */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#F8FAFC] 
                        [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="space-y-4 max-w-5xl mx-auto">
            {filteredNotifications.length > 0 ? (
              filteredNotifications.map((notif) => (
                <NotificationItem key={notif.id} notification={notif} />
              ))
            ) : (
              <div className="text-center py-12 text-slate-500 font-bold text-sm">
                لا توجد إشعارات تطابق بحثك حالياً.
              </div>
            )}
          </div>
        </div>

      </div>
    
    </>
  );
};