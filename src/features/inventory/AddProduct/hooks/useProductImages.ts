'use client';

import { useCallback } from 'react';
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_PRODUCT_IMAGES,
} from '../constants';
import type { ProductImageDraft } from '../types';

interface UseProductImagesParams {
  images: ProductImageDraft[];
  defaultAltPrefix: string;
  onChangeImages: (
    updater: (prev: ProductImageDraft[]) => ProductImageDraft[]
  ) => void;
  onValidationMessage: (message: string) => void;
}

export function useProductImages({
  images,
  defaultAltPrefix,
  onChangeImages,
  onValidationMessage,
}: UseProductImagesParams) {
  const addFiles = useCallback(
    (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      const remainingSlots = MAX_PRODUCT_IMAGES - images.length;

      if (remainingSlots <= 0) {
        onValidationMessage(
          `الحد الأقصى للصور هو ${MAX_PRODUCT_IMAGES} صور فقط.`
        );
        return;
      }

      const accepted: ProductImageDraft[] = [];
      let rejectedCount = 0;

      for (const file of files.slice(0, remainingSlots)) {
        const isValidType = ALLOWED_IMAGE_TYPES.includes(file.type);
        const isValidSize = file.size <= MAX_IMAGE_SIZE_BYTES;

        if (!isValidType || !isValidSize) {
          rejectedCount += 1;
          continue;
        }

        accepted.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          previewUrl: URL.createObjectURL(file),
          alt_text: defaultAltPrefix || file.name,
          is_primary: images.length === 0 && accepted.length === 0,
          sort_order: images.length + accepted.length,
        });
      }

      if (rejectedCount > 0) {
        onValidationMessage(
          'تم تجاهل بعض الملفات: الصيغ المدعومة PNG / JPG / WEBP وبحد أقصى 5 ميجابايت.'
        );
      }

      if (accepted.length > 0) {
        onChangeImages((prev) => [...prev, ...accepted]);
      }
    },
    [defaultAltPrefix, images.length, onChangeImages, onValidationMessage]
  );

  const removeImage = useCallback(
    (imageId: string) => {
      onChangeImages((prev) => {
        const target = prev.find((img) => img.id === imageId);
        if (target?.previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(target.previewUrl);
        }

        const remaining = prev
          .filter((img) => img.id !== imageId)
          .map((img, index) => ({ ...img, sort_order: index }));

        if (remaining.length > 0 && !remaining.some((img) => img.is_primary)) {
          remaining[0] = { ...remaining[0], is_primary: true };
        }
        return remaining;
      });
    },
    [onChangeImages]
  );

  const setPrimaryImage = useCallback(
    (imageId: string) => {
      onChangeImages((prev) =>
        prev.map((img) => ({ ...img, is_primary: img.id === imageId }))
      );
    },
    [onChangeImages]
  );

  const updateImageAlt = useCallback(
    (imageId: string, alt_text: string) => {
      onChangeImages((prev) =>
        prev.map((img) => (img.id === imageId ? { ...img, alt_text } : img))
      );
    },
    [onChangeImages]
  );

  const revokeAll = useCallback((list: ProductImageDraft[]) => {
    list.forEach((img) => {
      if (img.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(img.previewUrl);
      }
    });
  }, []);

  return { addFiles, removeImage, setPrimaryImage, updateImageAlt, revokeAll };
}