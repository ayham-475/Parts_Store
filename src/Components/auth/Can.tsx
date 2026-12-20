'use client';

import React from 'react';
import { AppRole, PermissionKey } from '../../features/auth/permissions';
import { useAuthSession } from '../../Hooks/UseContext/useAuthSession';

interface CanProps {
  /** صلاحية مطلوبة */
  permission?: PermissionKey;
  /** يكفي امتلاك واحدة من هذه الصلاحيات */
  anyOf?: PermissionKey[];
  /** الأدوار المسموح لها (اختياري) */
  roles?: AppRole | AppRole[];
  /** عنصر بديل يظهر في حال عدم توفر الصلاحية (مثل أيقونة قفل) */
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function Can({
  permission,
  anyOf,
  roles,
  fallback = null,
  children,
}: CanProps) {
  const { can, canAny, hasRole, isLoading } = useAuthSession();

  if (isLoading) return null;

  if (roles && !hasRole(roles)) {
    return <>{fallback}</>;
  }

  if (permission && !can(permission)) {
    return <>{fallback}</>;
  }

  if (anyOf && anyOf.length > 0 && !canAny(anyOf)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
