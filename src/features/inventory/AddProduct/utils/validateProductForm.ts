import type { AddProductFormState, FormValidationErrors } from '../types';

export function validateProductForm(
  form: AddProductFormState
): FormValidationErrors {
  const errors: FormValidationErrors = {};

  if (form.master_part_mode === 'existing') {
    if (!form.selected_master_part_id) {
      errors.master_part =
        'يرجى اختيار قطعة مرجعية مسجلة أو إنشاء قطعة جديدة';
    }
  } else {
    if (
      !form.new_master_part.category_id ||
      !form.new_master_part.name_ar.trim()
    ) {
      errors.master_part =
        'يرجى إدخال تصنيف القطعة واسمها المرجعي بالعربية';
    } else if (
      !form.new_master_part.is_universal &&
      form.new_master_part.compatibilities.length === 0
    ) {
      errors.master_part =
        'يرجى إضافة توافق واحد على الأقل مع السيارات أو تفعيل خيار قطعة عامة';
    }
  }

  if (!form.product_name_ar.trim()) {
    errors.product_name_ar = 'اسم المنتج التجاري بالعربية مطلوب';
  }

  if (!form.sku.trim()) {
    errors.sku = 'رمز التخزين (SKU) مطلوب وفريد';
  }

  const price = Number(form.price_yer);
  if (!form.price_yer.trim() || Number.isNaN(price) || price < 0) {
    errors.price_yer = 'يرجى إدخال سعر بيع صحيح بالريال اليمني';
  }

  if (form.compare_at_price_yer.trim() !== '') {
    const comparePrice = Number(form.compare_at_price_yer);
    if (Number.isNaN(comparePrice) || comparePrice < price) {
      errors.compare_at_price_yer =
        'السعر قبل الخصم يجب أن يكون أكبر من أو يساوي سعر البيع';
    }
  }

  const qty = Number(form.quantity_on_hand);
  if (form.quantity_on_hand.trim() !== '' && (Number.isNaN(qty) || qty < 0)) {
    errors.quantity_on_hand = 'الكمية الافتتاحية لا يمكن أن تكون سالبة';
  }

  return errors;
}