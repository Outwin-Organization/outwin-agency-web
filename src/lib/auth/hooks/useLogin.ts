'use client'

import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import type { AuthError } from '@supabase/supabase-js'
import { useTranslations } from 'next-intl'
import { useRouter as useNextRouter } from 'next/navigation'

import { useRouter } from '@/i18n/navigation'
import { createClient } from '@/lib/supabase/client'
import type { LoginInputType } from '@/lib/schemas/inputs/login-inputs.schema'

const ROLE_ROUTES: Record<string, string> = {
    studio_manager: '/dashboard',
    account_manager: '/dashboard',
    management: '/dashboard',
}

export function useLogin() {
    const router = useRouter()
    const nextRouter = useNextRouter()
    const t = useTranslations('auth')
    const supabase = createClient()

    const signInMutation = useMutation({
        mutationFn: async ({ email, password }: LoginInputType) => {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (error) throw error

            return data
        },

        onSuccess: async ({ user }) => {
            if (!user) {
                toast.error(t('errors.generic_login_error'))
                return
            }

            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single()

            const destination = profile ? ROLE_ROUTES[profile.role] : undefined

            if (profileError || !destination) {
                await supabase.auth.signOut()
                toast.error(t('errors.unsupported_role'))
                return
            }

            toast.success(t('success.signin'))
            router.push(destination)
            nextRouter.refresh()
        },

        onError: (error: AuthError) => {
            toast.error(error.message || t('errors.generic_login_error'))
        },
    })

    const signOutMutation = useMutation<void, AuthError>({
        mutationFn: async () => {
            const { error } = await supabase.auth.signOut()

            if (error) throw error
        },

        onSuccess: () => {
            toast.success(t('success.signout'))
            router.replace('/login')
            router.refresh()
        },

        onError: (error) => {
            toast.error(error.message || t('errors.generic_logout_error'))
        },
    })

    return {
        signInWithPassword: signInMutation.mutate,
        signOut: signOutMutation.mutate,
        signInMutation,
        signOutMutation,
        isLoading:
            signInMutation.isPending || signOutMutation.isPending,
        isSuccess: signInMutation.isSuccess,
        isError: signInMutation.isError,
        error: signInMutation.error,
    }
}
