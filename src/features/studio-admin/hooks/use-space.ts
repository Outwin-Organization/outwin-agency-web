import { useQuery } from "@tanstack/react-query";
import { fetchBookingSpacesAction } from "@/features/studio-admin/actions/bookings.actions";

export default function useSpace(spaceId?: string) {
    const {
        data: spaces,
        error: spacesError,
        isLoading: spacesLoading,
    } = useQuery({
        queryKey: ["space-types"],
        queryFn: fetchBookingSpacesAction,
    });

    const {
        data: space,
        error: spaceError,
        isLoading: spaceLoading,
    } = useQuery({
        queryKey: ["space-type", spaceId],
        queryFn: async () => (await fetchBookingSpacesAction()).find((candidate) => candidate.id === spaceId) ?? null,
        enabled: !!spaceId,
    });

    return {
        spaces,
        space,

        spacesError,
        spaceError,

        isLoading: spacesLoading || spaceLoading,
    };
}
