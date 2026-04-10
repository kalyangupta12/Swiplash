'use client';

import { SWRConfig } from 'swr';

export function SWRProvider({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        // Don't retry on 4xx — they won't recover without user action
        // and hammering retries triggers the API rate-limiter (429).
        onErrorRetry: (error, _key, _config, revalidate, { retryCount }) => {
          const status = error?.response?.status;
          if (status && status >= 400 && status < 500) return;
          if (retryCount >= 3) return;
          setTimeout(() => revalidate({ retryCount }), 5000);
        },
      }}
    >
      {children}
    </SWRConfig>
  );
}
