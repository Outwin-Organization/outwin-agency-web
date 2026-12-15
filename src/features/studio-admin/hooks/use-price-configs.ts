"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdatePriceConfigInput } from "@/lib/schemas/price-config.schema";
import { deletePriceConfigAction, syncRequiredPriceConfigsAction, updatePriceConfigAction } from "../actions/price_config";
import { PRICE_CONFIGS_QUERY_KEY, usePriceConfigQuery } from "./use-price-config-query";

export function usePriceConfigs() {
    const queryClient = useQueryClient();
    const priceConfigsQuery = usePriceConfigQuery();

    const invalidateCatalogDependents = () => {
        for (const queryKey of [
            PRICE_CONFIGS_QUERY_KEY,
            ["studio-admin", "bookings"],
            ["studio-admin", "booking-detail"],
            ["studio-admin", "invoices"],
            ["studio-admin", "invoice"],
            ["studio-admin", "calendar-data"],
            ["studio-admin", "invoiceable-bookings"],
            ["studio-admin", "search"],
        ]) queryClient.invalidateQueries({ queryKey });
    };

    // 1. Update Mutation
    const updatePriceConfigMutation = useMutation({
        mutationFn: (input: UpdatePriceConfigInput) => updatePriceConfigAction(input),
        onSuccess: () => {
            invalidateCatalogDependents();
        },
    });

    // 2. Delete Mutation
    const deletePriceConfigMutation = useMutation({
        mutationFn: (id: string) => deletePriceConfigAction(id),
        onSuccess: () => {
            invalidateCatalogDependents();
        },
    });

    // 3. Sync Required Mutation
    const syncRequiredConfigsMutation = useMutation({
        mutationFn: () => syncRequiredPriceConfigsAction(),
        onSuccess: () => {
            invalidateCatalogDependents();
        },
    });

    return {
        // Data & Loading States
        priceConfigs: priceConfigsQuery.data ?? [],
        isLoading: priceConfigsQuery.isLoading,
        isError: priceConfigsQuery.isError,
        error: priceConfigsQuery.error,
        refetch: priceConfigsQuery.refetch,

        // Mutations
        updatePriceConfig: updatePriceConfigMutation.mutateAsync,
        isUpdating: updatePriceConfigMutation.isPending,

        deletePriceConfig: deletePriceConfigMutation.mutateAsync,
        isDeleting: deletePriceConfigMutation.isPending,

        syncRequiredConfigs: syncRequiredConfigsMutation.mutateAsync,
        isSyncing: syncRequiredConfigsMutation.isPending,
    };
}
