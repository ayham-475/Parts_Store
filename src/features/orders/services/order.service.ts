import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import { Order, VendorSubOrder, CustomerOrder } from '../types';

export interface EnrichedSellerOrder extends VendorSubOrder {
  customerOrder?: CustomerOrder;
}

export const orderService = {
  async getSellerOrders(
    store_id?: string | number
  ): Promise<EnrichedSellerOrder[]> {
    const [subOrders, customerOrders] = await Promise.all([
      apiRequest<VendorSubOrder[]>(API_ENDPOINTS.vendorSubOrders),
      apiRequest<CustomerOrder[]>(API_ENDPOINTS.customerOrders),
    ]);

    const filteredSubOrders = store_id
      ? subOrders.filter((order) => String(order.store_id) === String(store_id))
      : subOrders;

    // ربط كل طلب فرعي للتاجر ببيانات الطلب الأم (اسم المستلم، الهاتف، رقم الطلب، طريقة التوصيل)
    const customerOrderMap = new Map(
      customerOrders.map((co) => [String(co.id), co])
    );

    return filteredSubOrders.map((sub) => ({
      ...sub,
      customerOrder: customerOrderMap.get(String(sub.customer_order_id)),
    }));
  },

 

};

export const calculateOrderStats = ({ orders }: { orders: EnrichedSellerOrder[] }) => {
  const DashboardOrderData = {
    total: orders.length,
    new: orders.filter((order) => order.vendor_status === 'awaiting_payment').length,
    processing: orders.filter((order) => order.vendor_status === 'preparing').length,
    ready: orders.filter((order) => order.vendor_status === 'shipped').length,
  };

  return DashboardOrderData;
};