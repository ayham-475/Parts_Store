import type { AddProductFormState } from '../types';
import { normalizePartNumber } from './partUtils';

export function buildAddProductFormData(
  form: AddProductFormState,
  publishNow: boolean
): FormData {
  const formData = new FormData();

  const technicalSpecsObject = form.new_master_part.technical_specs.reduce<
    Record<string, string>
  >((acc, row) => {
    const cleanKey = row.key.trim();
    const cleanVal = row.value.trim();
    if (cleanKey && cleanVal) acc[cleanKey] = cleanVal;
    return acc;
  }, {});

  const isExisting = form.master_part_mode === 'existing';
  const partBrandId =
    form.part_brand_id === '' ? null : Number(form.part_brand_id);
  const qtyOnHand =
    form.quantity_on_hand.trim() === ''
      ? 0
      : Math.max(0, Number(form.quantity_on_hand) || 0);
  const lowStockThreshold =
    form.low_stock_threshold.trim() === ''
      ? 0
      : Math.max(0, Number(form.low_stock_threshold) || 0);
  const compareAtPrice =
    form.compare_at_price_yer.trim() === ''
      ? null
      : Number(form.compare_at_price_yer);

  // Each top-level key maps 1-to-1 to a database table
  const payload = {
    master_part_mode: form.master_part_mode,

    // Table: master_parts
    master_parts: isExisting
      ? { id: form.selected_master_part_id || null }
      : {
          category_id: form.new_master_part.category_id || null,
          name_ar: form.new_master_part.name_ar.trim(),
          name_en: form.new_master_part.name_en.trim() || null,
          description: form.new_master_part.description?.trim() || null,
          technical_specs: technicalSpecsObject,
          is_universal: form.new_master_part.is_universal,
          is_active: true,
        },

    // Table: part_numbers
    part_numbers: isExisting
      ? form.selected_part_number_id
        ? { id: form.selected_part_number_id }
        : null
      : form.new_master_part.part_number.trim()
        ? {
            part_brand_id: partBrandId,
            part_number: form.new_master_part.part_number.trim(),
            normalized_number: normalizePartNumber(
              form.new_master_part.part_number
            ),
            number_type: form.new_master_part.number_type,
          }
        : null,

    // Table: part_compatibilities
    part_compatibilities:
      isExisting || form.new_master_part.is_universal
        ? []
        : form.new_master_part.compatibilities.map((c) => ({
            generation_id: c.generation_id,
            engine_id: c.engine_id,
            year_from: c.year_from,
            year_to: c.year_to,
            fitment_notes: c.fitment_notes.trim() || null,
          })),

    // Table: products
    products: {
      master_part_id: isExisting ? form.selected_master_part_id || null : null,
      part_number_id: isExisting ? form.selected_part_number_id || null : null,
      part_brand_id: partBrandId,
      sku: form.sku.trim().toUpperCase(),
      product_name_ar: form.product_name_ar.trim(),
      product_name_en: form.product_name_en.trim() || null,
      product_description: form.product_description.trim() || null,
      part_condition: form.part_condition,
      quality_grade: form.quality_grade,
      price_yer: Number(form.price_yer),
      compare_at_price_yer: compareAtPrice,
      origin_country: form.origin_country.trim() || null,
      warranty_days: Math.max(0, Number(form.warranty_days) || 0),
      is_active: publishNow ? form.is_active : false,
      channels: form.channels,
    },

    // Table: product_images (metadata; actual files are attached below under 'images')
    product_images: form.images.map((img, idx) => ({
      alt_text: img.alt_text.trim() || null,
      is_primary: img.is_primary,
      sort_order: idx,
    })),

    // Table: inventory
    inventory: {
      quantity_on_hand: qtyOnHand,
      quantity_reserved: 0,
      low_stock_threshold: lowStockThreshold,
      shelf_location: form.shelf_location.trim() || null,
    },

    // Table: inventory_movements
    inventory_movements:
      qtyOnHand > 0
        ? {
            movement_type: form.initial_movement_type,
            quantity_delta: qtyOnHand,
            reserved_delta: 0,
            quantity_on_hand_after: qtyOnHand,
            quantity_reserved_after: 0,
            notes: form.initial_movement_note.trim() || null,
          }
        : null,
  };

  formData.append('payload', JSON.stringify(payload));
  form.images.forEach((img) => {
    if (img.file) {
      formData.append('images', img.file);
    }
  });

  return formData;
}