import { apiRequest } from '../../../lib/api/client';
import { API_ENDPOINTS } from '../../../lib/api/endpoints';
import { AddProductFormData, PartCondition, QualityGrade } from '../types';

export interface InventoryAggregatePayload {
  catalog: {
    master_part_id: number | null;
    name_ar: string;
    name_en: string;
    category_id: number;
    category_name: string;
    compatible_vehicles: {
      model: string;
      years: string;
      engine: string;
    }[];
  };
  location: {
    location_id: number | null;
    warehouse_name: string;
    zone_or_aisle: string;
    shelf_code: string;
    is_active: boolean;
  };
  inventory: {
    part_manufacturer_id: number;
    store_id:string;
    manufacturer_name: string;
    merchant_sku: string;
    displayed_part_number: string;
    clean_part_number: string;
    part_condition: PartCondition;
    quality_grade: QualityGrade;
    country_of_manufacture: string;
    warranty_days: number;
    preparation_time_hours: number;
    available_qty: number;
    reserved_qty: number;
    low_stock_alert: number;
    reorder_qty: number;
    cost_price_yer: number;
    selling_price_yer: number;
    b2b_price_yer: number | null;
    seller_notes: string;
    is_active: boolean;
  };
  images: {
    id?: number;
    image_url: string;
    is_primary: boolean;
    sort_order: number;
  }[];
}

export interface InventoryUpdatePayload {
  location: InventoryAggregatePayload['location'];
  inventory: Omit<
    InventoryAggregatePayload['inventory'],
    'displayed_part_number' | 'clean_part_number' | 'reserved_qty' | 'is_active'
  >;
  images: InventoryAggregatePayload['images'];
  adjustment_reason: string | null;
}

export interface InventoryAggregateResponse extends InventoryAggregatePayload {
  id: number;
  store_id: number;
  inventory: InventoryAggregatePayload['inventory'] & {
    last_sold_at: string | null;
    created_at: string;
  };
}

// تحويل الكائن المجمّع القادم من الخادم إلى شكل حقول النموذج (AddProductFormData)
export function mapDtoToFormData(
  dto: InventoryAggregateResponse
): AddProductFormData {
  return {
    masterPartId:
      dto.catalog.master_part_id !== null
        ? String(dto.catalog.master_part_id)
        : null,
    categoryId: dto.catalog.category_id,
    manufacturerId: dto.inventory.part_manufacturer_id,
    store_id: dto.inventory.store_id,
    locationId: dto.location.location_id,
    nameAr: dto.catalog.name_ar,
    nameEn: dto.catalog.name_en,
    category: dto.catalog.category_name,
    displayedPartNumber: dto.inventory.displayed_part_number,
    cleanPartNumber: dto.inventory.clean_part_number,
    merchantSku: dto.inventory.merchant_sku,
    manufacturerName: dto.inventory.manufacturer_name,
    partCondition: dto.inventory.part_condition,
    qualityGrade: dto.inventory.quality_grade,
    countryOfManufacture: dto.inventory.country_of_manufacture,
    warrantyDays: dto.inventory.warranty_days,
    preparationTimeHours: dto.inventory.preparation_time_hours,
    description: dto.inventory.seller_notes,
    warehouseName: dto.location.warehouse_name,
    zoneOrAisle: dto.location.zone_or_aisle,
    shelfCode: dto.location.shelf_code,
    availableQty: dto.inventory.available_qty,
    lowStockAlert: dto.inventory.low_stock_alert,
    reorderQty: dto.inventory.reorder_qty,
    costPriceYer: dto.inventory.cost_price_yer,
    sellingPriceYer: dto.inventory.selling_price_yer,
    b2bPriceYer: dto.inventory.b2b_price_yer ?? 0,
    images: (dto.images ?? []).map((img, index) => ({
      id: String(img.id ?? `img-${index}`),
      url: img.image_url,
      label: img.is_primary ? 'الصورة الرئيسية' : `صورة إضافية ${index + 1}`,
      isPrimary: img.is_primary,
    })),
    compatibleVehicles: (dto.catalog.compatible_vehicles ?? []).map(
      (v, index) => ({
        id: `veh-${index}`,
        model: v.model,
        years: v.years,
        engine: v.engine,
      })
    ),
  };
}

export const addProductService = {

  // 1. جلب جميع أصناف المخزون (GET)
async GetInvontries(id?: string | number): Promise<InventoryAggregateResponse[]> {
  const inventories = await apiRequest<InventoryAggregateResponse[]>(
    API_ENDPOINTS.inventory,
    {
      method: 'GET',
    }
  );

  // 1. في حال عدم تمرير id (مثل واجهة المتجر للعملاء): إرجاع جميع المنتجات
  if (id === undefined || id === null || String(id).trim() === '') {
    return inventories;
  }

  // 2. في حال تمرير id (مثل لوحة تحكم التاجر): إرجاع منتجات هذا المتجر فقط
  return inventories.filter(
    (item) => String(item.inventory?.store_id) === String(id)
  );
},
  // 2. جلب بيانات صنف واحد للتعديل (GET /:id)
  async getInventoryById(
    id: string | number
  ): Promise<InventoryAggregateResponse> {
    return apiRequest<InventoryAggregateResponse>(
      `${API_ENDPOINTS.inventory}/${id}`,
      {
        method: 'GET',
      }
    );
  },


  // 3. إضافة صنف جديد إلى المخزون (POST)
  async registerInventory(
    data: AddProductFormData
  ): Promise<InventoryAggregateResponse> {
    const parsedMasterId =
      data.masterPartId !== null &&
      data.masterPartId !== '' &&
      !Number.isNaN(Number(data.masterPartId))
        ? Number(data.masterPartId)
        : null;

    const payload: InventoryAggregatePayload = {
      catalog: {
        master_part_id: parsedMasterId,
        name_ar: data.nameAr.trim(),
        name_en: data.nameEn.trim() || data.nameAr.trim(),
        category_id: data.categoryId ?? 1,
        category_name: data.category,
        compatible_vehicles: data.compatibleVehicles.map((v) => ({
          model: v.model,
          years: v.years,
          engine: v.engine,
        })),
      },
      location: {
        location_id: data.locationId ?? null,
        warehouse_name: data.warehouseName.trim(),
        zone_or_aisle: data.zoneOrAisle.trim() || 'عام',
        shelf_code: data.shelfCode.trim().toUpperCase(),
        is_active: true,
      },
      inventory: {
        part_manufacturer_id: data.manufacturerId ?? 1,
        store_id: data.store_id ,
        manufacturer_name: data.manufacturerName,
        merchant_sku: data.merchantSku.trim().toUpperCase(),
        displayed_part_number: data.displayedPartNumber.trim(),
        clean_part_number: data.cleanPartNumber.trim().toUpperCase(),
        part_condition: data.partCondition,
        quality_grade: data.qualityGrade,
        country_of_manufacture: data.countryOfManufacture,
        warranty_days: data.warrantyDays,
        preparation_time_hours: data.preparationTimeHours,
        available_qty: data.availableQty,
        reserved_qty: 0,
        low_stock_alert: data.lowStockAlert,
        reorder_qty: data.reorderQty,
        cost_price_yer: data.costPriceYer,
        selling_price_yer: data.sellingPriceYer,
        b2b_price_yer: data.b2bPriceYer > 0 ? data.b2bPriceYer : null,
        seller_notes: data.description.trim(),
        is_active: true,
      },
      images: data.images.map((img, index) => ({
        image_url: img.url,
        is_primary: img.isPrimary,
        sort_order: index,
      })),
    };

    return apiRequest<InventoryAggregateResponse>(API_ENDPOINTS.inventory, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
// 5. حذف صنف من المخزون (DELETE /:id)
  async deleteInventory(
    id: string | number
  ): Promise<{ message: string; id?: string | number }> {
    const cleanEndpoint = API_ENDPOINTS.inventory.replace(/\/+$/, '');

    return apiRequest<{ message: string; id?: string | number }>(
      `${cleanEndpoint}/${id}`,
      {
        method: 'DELETE',
      }
    );
  },
  // 4. تحديث بيانات صنف موجود مع إرسال سبب تعديل الكمية للتدقيق (PUT /:id)
  async updateInventory(
    id: string | number,
    data: AddProductFormData,
    adjustmentReason?: string
  ): Promise<InventoryAggregateResponse> {
    const payload: InventoryUpdatePayload = {
      location: {
        location_id: data.locationId ?? null,
        warehouse_name: data.warehouseName.trim(),
        zone_or_aisle: data.zoneOrAisle.trim() || 'عام',
        shelf_code: data.shelfCode.trim().toUpperCase(),
        is_active: true,
      },
      inventory: {
        part_manufacturer_id: data.manufacturerId ?? 1,
        store_id: data.store_id,
        manufacturer_name: data.manufacturerName,
        merchant_sku: data.merchantSku.trim().toUpperCase(),
        part_condition: data.partCondition,
        quality_grade: data.qualityGrade,
        country_of_manufacture: data.countryOfManufacture,
        warranty_days: data.warrantyDays,
        preparation_time_hours: data.preparationTimeHours,
        available_qty: data.availableQty,
        low_stock_alert: data.lowStockAlert,
        reorder_qty: data.reorderQty,
        cost_price_yer: data.costPriceYer,
        selling_price_yer: data.sellingPriceYer,
        b2b_price_yer: data.b2bPriceYer > 0 ? data.b2bPriceYer : null,
        seller_notes: data.description.trim(),
      },
      images: data.images.map((img, index) => ({
        image_url: img.url,
        is_primary: img.isPrimary,
        sort_order: index,
      })),
      adjustment_reason: adjustmentReason?.trim() || null,
    };

    return apiRequest<InventoryAggregateResponse>(
      `${API_ENDPOINTS.inventory}/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
  
  },
};