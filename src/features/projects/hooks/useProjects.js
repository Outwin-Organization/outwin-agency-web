// features/projects/hooks/useProjects.js

'use client';

/**
 * Projects Data Hooks
 * Priority: P0 (Core Data Fetching)
 * 
 * هذه الـ hooks توفر:
 * - Type-safe data fetching
 * - Automatic caching
 * - Loading & error states
 * - Optimistic updates
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/providers/QueryProvider';
import {
  getAllProjects,
  getProjectBySlug,
  getFeaturedProjects,
  getProjectsByServiceSlug,
  searchProjects,
  getProjectsStats,
} from "@/features/projects/api/projects";

// ===== Get All Projects =====
export function useProjects(options = {}) {
  return useQuery({
    queryKey: queryKeys.projects.all,
    queryFn: () => getAllProjects(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
}

// ===== Get Single Project =====
export function useProject(slug, options = {}) {
  return useQuery({
    queryKey: queryKeys.projects.detail(slug),
    queryFn: () => getProjectBySlug(slug),
    enabled: !!slug, // فقط إذا كان الـ slug موجود
    staleTime: 10 * 60 * 1000, // 10 minutes
    ...options,
  });
}

// ===== Get Featured Projects =====
export function useFeaturedProjects(limit = 6) {
  return useQuery({
    queryKey: queryKeys.projects.featured,
    queryFn: () => getFeaturedProjects(limit),
    staleTime: 5 * 60 * 1000,
  });
}

// ===== Get Projects Assigned to a Service =====
export function useProjectsByService(serviceSlug, locale = 'ar') {
  return useQuery({
    queryKey: [...queryKeys.projects.byService(serviceSlug), locale],
    queryFn: () => getProjectsByServiceSlug(serviceSlug, locale),
    enabled: Boolean(serviceSlug),
    staleTime: 5 * 60 * 1000,
  });
}

// ===== Search Projects =====
export function useSearchProjects(searchTerm) {
  return useQuery({
    queryKey: queryKeys.projects.search(searchTerm),
    queryFn: () => searchProjects(searchTerm),
    enabled: searchTerm?.length >= 2, // فقط إذا كان البحث أكثر من حرفين
    staleTime: 2 * 60 * 1000, // 2 minutes (البحث يتغير أسرع)
  });
}

// ===== Get Projects Stats =====
export function useProjectsStats() {
  return useQuery({
    queryKey: ['projects', 'stats'],
    queryFn: () => getProjectsStats(),
    staleTime: 30 * 60 * 1000, // 30 minutes (الإحصائيات بطيئة التغيير)
  });
}

// ===== Prefetch Projects (للتحميل المسبق) =====
export function usePrefetchProject() {
  const queryClient = useQueryClient();

  return (slug) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.projects.detail(slug),
      queryFn: () => getProjectBySlug(slug),
      staleTime: 5 * 60 * 1000,
    });
  };
}

// ===== Invalidate Projects Cache (لتحديث البيانات) =====
export function useInvalidateProjects() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.projects.all,
    });
  };
}

// ===== Optimistic Update Example (إذا كان لديك mutations) =====
export function useLikeProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, liked }) => {
      // API call هنا
      const response = await fetch(`/api/projects/${projectId}/like`, {
        method: 'POST',
        body: JSON.stringify({ liked }),
      });
      return response.json();
    },
    
    // Optimistic update
    onMutate: async ({ projectId, liked }) => {
      // إلغاء أي queries قيد التنفيذ
      await queryClient.cancelQueries({
        queryKey: queryKeys.projects.detail(projectId),
      });

      // حفظ القيمة السابقة
      const previousProject = queryClient.getQueryData(
        queryKeys.projects.detail(projectId)
      );

      // تحديث فوري (قبل وصول الـ response)
      queryClient.setQueryData(
        queryKeys.projects.detail(projectId),
        (old) => ({
          ...old,
          liked,
          likes: old.likes + (liked ? 1 : -1),
        })
      );

      return { previousProject };
    },

    // إذا فشلت العملية، أعد البيانات القديمة
    onError: (err, variables, context) => {
      queryClient.setQueryData(
        queryKeys.projects.detail(variables.projectId),
        context.previousProject
      );
    },

    // بعد النجاح، احصل على البيانات الجديدة
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.detail(variables.projectId),
      });
    },
  });
}

// ===== Export All =====
const useProjectsHooks = {
  useProjects,
  useProject,
  useFeaturedProjects,
  useProjectsByService,
  useSearchProjects,
  useProjectsStats,
  usePrefetchProject,
  useInvalidateProjects,
  useLikeProject,
};

export default useProjectsHooks;
