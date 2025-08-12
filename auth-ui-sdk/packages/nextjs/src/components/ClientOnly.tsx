/**
 * Next.js ClientOnly Component
 * Renders content only on client-side (after hydration)
 */

'use client';

import React from 'react';
import { useAuthState } from '../providers/AuthProvider.js';
import type { ClientOnlyProps } from './types.js';

/**
 * Component for client-only rendering
 * Prevents hydration mismatches in Next.js
 */
export function ClientOnly({ children, fallback }: ClientOnlyProps) {
  const { isClient } = useAuthState();
  
  if (!isClient) {
    return fallback || null;
  }
  
  return <>{children}</>;
}