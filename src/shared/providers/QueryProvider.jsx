// app/providers/QueryProvider.jsx

'use client';

/**
 * React Query Provider
 * Priority: P0 (Client-Side Data Management)
 * 
 * Features:
 * - Automatic caching
 * - Background refetching
 * - Error handling
 * - Optimistic updates
 * - DevTools integration
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

// ===== Query Client Configuration =====
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Caching strategy
        staleTime: 60 * 1000, // البيانات "طازجة" لمدة دقيقة
        gcTime: 5 * 60 * 1000, // Garbage collection بعد 5 دقائق (كانت cacheTime)
        
        // Retry strategy
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        
        // Refetch strategy
        refetchOnWindowFocus: false, // لا تعيد الجلب عند التركيز على النافذة
        refetchOnMount: false, // لا تعيد الجلب عند تركيب المكون
        refetchOnReconnect: true, // أعد الجلب عند إعادة الاتصال
        
        // Error handling
        throwOnError: false, // لا ترمي الأخطاء (نديرها يدوياً)
      },
      mutations: {
        // للعمليات التي تغير البيانات (إذا احتجتها)
        retry: 1,
        onError: (error) => {
          console.error('❌ Mutation error:', error);
          // يمكن إضافة toast notification هنا
        },
      },
    },
  });
}

// ===== Browser-only Query Client =====
let browserQueryClient = undefined;

function getQueryClient() {
  if (typeof window === 'undefined') {
    // Server: كل مرة client جديد
    return makeQueryClient();
  } else {
    // Browser: استخدم نفس الـ client
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

// ===== Provider Component =====
export default function QueryProvider({ children }) {
  // استخدم useState لضمان أن الـ client لا يتغير أثناء الـ render
  const [queryClient] = useState(() => getQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      
      {/* DevTools: تظهر فقط في التطوير */}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools 
          initialIsOpen={false} 
          position="bottom-right"
          buttonPosition="bottom-right"
        />
      )}
    </QueryClientProvider>
  );
}

// ===== Export Query Keys (للتنظيم) =====
export const queryKeys = {
  projects: {
    all: ['projects'],
    list: (filters) => ['projects', 'list', filters],
    detail: (slug) => ['projects', 'detail', slug],
    featured: ['projects', 'featured'],
    byCategory: (categoryId) => ['projects', 'category', categoryId],
    byService: (serviceSlug) => ['projects', 'service', serviceSlug],
    search: (term) => ['projects', 'search', term],
  },
  categories: {
    all: ['categories'],
    detail: (slug) => ['categories', 'detail', slug],
  },
  posts: {
    all: ['posts'],
    detail: (slug) => ['posts', 'detail', slug],
  },
};
