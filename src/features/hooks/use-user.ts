// src/features/users/hooks/useUser.ts
import { useQuery } from "@tanstack/react-query";
import type { UseQueryOptions } from "@tanstack/react-query";
import { getUserById } from "@/lib/supabase/services/auth/user/get-user-by-id.service";
import type { User } from "@/lib/schemas/user.schema";

interface UseUserOptions {
    userId?: string | null;
    queryOptions?: Omit<UseQueryOptions<User, Error>, 'queryKey' | 'queryFn'>;
}

export const useUser = ({ userId, queryOptions }: UseUserOptions = {}) => {
    return useQuery<User, Error>({
        queryKey: ["user", userId ?? "current"],
        queryFn: () => {
            if (!userId) throw new Error("User ID is required");
            return getUserById(userId);
        },
        enabled: !!userId && (queryOptions?.enabled ?? true),
        ...queryOptions,
    });
};
