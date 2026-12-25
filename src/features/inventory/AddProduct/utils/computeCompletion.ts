import type { AddProductFormState, CompletionCheckItem } from '../types';

export function computeProductCompletion(form: AddProductFormState): {
  items: CompletionCheckItem[];
  percentage: number;
} {
  const masterDone =
    form.master_part_mode === 'existing'
      ? Boolean(form.selected_master_part_id)
      : Boolean(
          form.new_master_part.category_id &&
            form.new_master_part.name_ar.trim() &&
            (form.new_master_part.is_universal ||
              form.new_master_part.compatibilities.length > 0)
        );

  const commercialDone = Boolean(
    form.product_name_ar.trim() && form.sku.trim()
  );

  const priceVal = Number(form.price_yer);
  const compareVal = form.compare_at_price_yer.trim()
    ? Number(form.compare_at_price_yer)
    : null;
  const pricingDone =
    Boolean(form.price_yer.trim()) &&
    !Number.isNaN(priceVal) &&
    priceVal >= 0 &&
    (compareVal === null || compareVal >= priceVal);

  const imagesDone = form.images.length > 0;

  const shelfAndReceiptDone = Boolean(
    form.shelf_location.trim() &&
      ((Number(form.quantity_on_hand) || 0) === 0 ||
        form.initial_movement_note.trim())
  );

  const items: CompletionCheckItem[] = [
    {
      id: 'master',
      label: 'القطعة المرجعية والتوافق',
      completed: masterDone,
      targetSectionId: 'section-master-part',
    },
    {
      id: 'commercial',
      label: 'البيانات التجارية والرمز',
      completed: commercialDone,
      targetSectionId: 'section-commercial-info',
    },
    {
      id: 'pricing',
      label: 'التسعير والمخزون الأولي',
      completed: pricingDone,
      targetSectionId: 'section-pricing-inventory',
    },
    {
      id: 'images',
      label: 'الصور والوسائط',
      completed: imagesDone,
      targetSectionId: 'section-images',
    },
    {
      id: 'shelf',
      label: 'موقع الرف والتوريد',
      completed: shelfAndReceiptDone,
      targetSectionId: 'section-shelf-receipt',
    },
  ];

  const completedCount = items.filter((item) => item.completed).length;
  const percentage = Math.round((completedCount / items.length) * 100);

  return { items, percentage };
}