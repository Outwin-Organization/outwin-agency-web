import { useQuery } from '@tanstack/react-query';
import { fetchBookingSetupsAction } from '@/features/studio-admin/actions/bookings.actions';

function useSetups() {
    const { data: setups = [], error, isLoading, isError } = useQuery({
        queryKey: ["setups"],
        queryFn: fetchBookingSetupsAction,
    });

    return {
        setups,
        isLoading,
        isError,
        error,
    };
}

export default useSetups;