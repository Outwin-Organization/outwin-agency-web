'use client'

import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import type { AuthError } from '@supabase/supabase-js'

import { useRouter } from '@/i18n/navigation'
import { createClient } from '@/lib/supabase/client'
import type { RegisterInputType } from '@/lib/schemas/inputs/register-inputs.schema'

export function useRegister() {
    const router = useRouter()
    const t = useTranslations('auth')
    const supabase = createClient()

    const signUpMutation = useMutation({
        mutationFn: async ({
            email,
            password,
            full_name,
        }: RegisterInputType) => {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name,
                    },
                },
            })

            if (error) throw error

            if (!data.user) {
                throw new Error(t('errors.generic_register_error'))
            }

            return data
        },

        onSuccess: ({ session }) => {
            // Email confirmation disabled
            if (session) {
                toast.success(t('success.register'))

                router.push('/')
                router.refresh()
                return
            }

            // Email confirmation enabled
            toast.info(t('success.confirm_email'))
            router.push('/login')
        },

        onError: (error: AuthError | Error) => {
            switch (error.message) {
                case 'User already registered':
                    toast.error(t('errors.user_already_exists'))
                    break

                case 'Password should be at least 6 characters':
                    toast.error(t('errors.weak_password'))
                    break

                default:
                    toast.error(t('errors.generic_register_error'))
            }
        },
    })

    return {
        // Actions
        signUpWithPassword: signUpMutation.mutate,

        signUpMutation,

        // State
        isLoading: signUpMutation.isPending,
        isSuccess: signUpMutation.isSuccess,
        isError: signUpMutation.isError,
        error: signUpMutation.error,
    }
}
