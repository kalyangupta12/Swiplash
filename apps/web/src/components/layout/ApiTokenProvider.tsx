'use client';

import { useEffect, useRef } from 'react';
import { useAuth } from '@clerk/nextjs';
import { setAuthToken } from '@/lib/api';

export function ApiTokenProvider() {
  const { getToken } = useAuth();
  const getTokenRef = useRef(getToken);

  // Keep the ref current on every render so the interceptor always uses
  // the latest Clerk getToken without re-registering the interceptor.
  useEffect(() => {
    getTokenRef.current = getToken;
  });

  useEffect(() => {
    setAuthToken(() => getTokenRef.current());
  }, []); // register interceptor only once

  return null;
}
