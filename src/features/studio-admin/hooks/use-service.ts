import { createClient } from '@/lib/supabase/client'
import getServices from '@/lib/supabase/services/outwin-services/get-outwin-service.service'
import { useQuery } from '@tanstack/react-query'

function useService() {

    const supabase = createClient()
    // read
    const { data: services, error, isLoading: fetchLoading } = useQuery({
        queryKey: ["services"],
        queryFn: () => getServices(supabase),
    })

    return {
        services,
        error,
        isLoading: fetchLoading
    }
}

export default useService
