'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { useLocale } from 'next-intl'
import { toast } from 'sonner'
import { useLogin } from '@/lib/auth/hooks/useLogin'
import { createClient } from '@/lib/supabase/client'
import { LoginInputsSchema } from '@/lib/schemas/inputs/login-inputs.schema'

function Page() {
    const locale = useLocale()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
    const [isResetMode, setIsResetMode] = useState(false)
    const [isSendingRecovery, setIsSendingRecovery] = useState(false)
    const [recoverySent, setRecoverySent] = useState(false)

    const { signInWithPassword, isLoading } = useLogin()

    const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        const result = LoginInputsSchema.safeParse({ email, password })

        if (!result.success) {
            const errors: Record<string, string> = {}
            for (const issue of result.error.issues) {
                errors[issue.path[0] as string] = issue.message
            }
            setFieldErrors(errors)
            return
        }

        setFieldErrors({})
        signInWithPassword(result.data)
    }

    const onRecoverySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsSendingRecovery(true)

        try {
            const redirectTo = new URL(
                `/${locale}/reset-password?recovery=1`,
                window.location.origin,
            ).toString()
            const { error } = await createClient().auth.resetPasswordForEmail(
                email.trim(),
                { redirectTo },
            )

            if (error) {
                toast.error(error.message)
                return
            }

            setRecoverySent(true)
            toast.success('إذا كان البريد مسجلاً، ستصلك رسالة لاستعادة كلمة المرور')
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'تعذر إرسال رابط الاستعادة')
        } finally {
            setIsSendingRecovery(false)
        }
    }

    return (
        <div
            dir="rtl"
            lang="ar"
            className="dark min-h-screen flex items-center justify-center bg-studio-background selection:bg-studio-primary selection:text-studio-on-primary relative overflow-hidden"
        >
            {/* Background ambient blobs */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-[-15%] right-[-10%] w-[55vw] h-[55vw] rounded-full bg-studio-primary/8 blur-[140px]" />
                <div className="absolute bottom-[-15%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-studio-secondary/10 blur-[160px]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30vw] h-[30vw] rounded-full bg-studio-surface-container/20 blur-[100px]" />
                {/* Dot grid */}
                <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: 'radial-gradient(circle, #69d7da 1px, transparent 0)',
                        backgroundSize: '32px 32px',
                    }}
                />
            </div>

            <div className="relative z-10 w-full max-w-[420px] mx-4">
                {/* Logo + Brand */}
                <div className="flex flex-col items-center gap-3 mb-8">
                    <div className="relative">
                        <div className="w-20 h-20 rounded-2xl bg-studio-surface-container border border-studio-primary/20 flex items-center justify-center shadow-[0_0_40px_rgba(105,215,218,0.15)]">
                            <Image src="/Icon.svg" alt="Outwin Studio" width={40} height={40} className="object-contain" priority />
                        </div>
                        <div className="absolute -inset-1 rounded-2xl border border-studio-primary/10 animate-pulse" />
                    </div>
                    <div className="text-center">
                        <h1 className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface font-bold tracking-tight">
                            Outwin Studio
                        </h1>
                        <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mt-1 tracking-widest uppercase">
                            نظام الإدارة الداخلي
                        </p>
                    </div>
                </div>

                {/* Form Card */}
                <div className="relative bg-studio-surface-container rounded-2xl border border-studio-outline-variant overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.5)]">
                    {/* Top accent line */}
                    <div className="h-[2px] w-full bg-gradient-to-l from-transparent via-studio-primary to-transparent" />

                    <div className="p-8">
                        <div className="mb-6">
                            <h2 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface font-semibold">
                                تسجيل الدخول
                            </h2>
                            <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant mt-1">
                                أدخل بيانات الاعتماد للوصول للوحة التحكم
                            </p>
                        </div>

                        {!isResetMode && <form className="flex flex-col gap-5" onSubmit={onSubmit}>
                            {/* Email field */}
                            <div className="flex flex-col gap-2">
                                <label
                                    className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant"
                                    htmlFor="email"
                                >
                                    البريد الإلكتروني
                                </label>
                                <div className="relative group">
                                    <span className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-studio-on-surface-variant group-focus-within:text-studio-primary transition-colors">
                                        <span className="material-symbols-outlined text-[20px]">alternate_email</span>
                                    </span>
                                    <input
                                        id="email"
                                        dir="ltr"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="user@outwinstudio.com"
                                        style={{ textAlign: 'right' }}
                                        className="w-full bg-studio-surface-container-high border border-studio-outline-variant rounded-xl py-3.5 pr-11 pl-4 font-studio-body-md text-studio-body-md text-studio-on-surface focus:outline-none focus:border-studio-primary focus:ring-2 focus:ring-studio-primary/20 transition-all placeholder:text-studio-on-surface-variant/40"
                                    />
                                </div>
                                {fieldErrors.email && (
                                    <p className="font-studio-label-md text-studio-label-md text-studio-error">
                                        {fieldErrors.email}
                                    </p>
                                )}
                            </div>

                            {/* Password field */}
                            <div className="flex flex-col gap-2">
                                <label
                                    className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant"
                                    htmlFor="password"
                                >
                                    كلمة المرور
                                </label>
                                <div className="relative group">
                                    <span className="absolute inset-y-0 right-3.5 flex items-center pointer-events-none text-studio-on-surface-variant group-focus-within:text-studio-primary transition-colors">
                                        <span className="material-symbols-outlined text-[20px]">lock</span>
                                    </span>
                                    <input
                                        id="password"
                                        dir="ltr"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        style={{ textAlign: 'right' }}
                                        className="w-full bg-studio-surface-container-high border border-studio-outline-variant rounded-xl py-3.5 pr-11 pl-11 font-studio-body-md text-studio-body-md text-studio-on-surface focus:outline-none focus:border-studio-primary focus:ring-2 focus:ring-studio-primary/20 transition-all placeholder:text-studio-on-surface-variant/40"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        className="absolute inset-y-0 left-3 flex items-center text-studio-on-surface-variant hover:text-studio-primary transition-colors focus:outline-none"
                                    >
                                        <span className="material-symbols-outlined text-[20px]">
                                            {showPassword ? 'visibility_off' : 'visibility'}
                                        </span>
                                    </button>
                                </div>
                                {fieldErrors.password && (
                                    <p className="font-studio-label-md text-studio-label-md text-studio-error">
                                        {fieldErrors.password}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end -mt-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setRecoverySent(false)
                                        setIsResetMode(true)
                                    }}
                                    className="font-studio-label-md text-studio-label-md text-studio-primary hover:text-studio-primary-fixed hover:underline transition-colors"
                                >
                                    نسيت كلمة المرور؟
                                </button>
                            </div>

                            {/* Submit button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-studio-primary text-studio-on-primary font-studio-title-lg text-studio-body-lg font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 hover:bg-studio-primary-fixed active:scale-[0.98] transition-all shadow-[0_8px_24px_rgba(105,215,218,0.25)] disabled:opacity-60 disabled:cursor-not-allowed mt-1"
                            >
                                {isLoading ? (
                                    <>
                                        <span className="w-5 h-5 border-2 border-studio-on-primary/30 border-t-studio-on-primary rounded-full animate-spin" />
                                        جاري تسجيل الدخول...
                                    </>
                                ) : (
                                    <>
                                        تسجيل الدخول
                                        <span className="material-symbols-outlined text-[20px] rotate-180">login</span>
                                    </>
                                )}
                            </button>
                        </form>}

                        {isResetMode && (
                            recoverySent ? (
                                <div className="flex flex-col gap-5 text-center">
                                    <p role="status" className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">
                                        افتح رسالة الاستعادة من نفس المتصفح الذي طلبت منه تغيير كلمة المرور.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setIsResetMode(false)}
                                        className="font-studio-label-md text-studio-primary hover:text-studio-primary-fixed hover:underline transition-colors"
                                    >
                                        العودة لتسجيل الدخول
                                    </button>
                                </div>
                            ) : (
                                <form className="flex flex-col gap-5" onSubmit={onRecoverySubmit}>
                                    <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">
                                        أدخل بريد حسابك وسنرسل رابطًا لتعيين كلمة مرور جديدة.
                                    </p>
                                    <div className="flex flex-col gap-2">
                                        <label
                                            className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant"
                                            htmlFor="recovery-email"
                                        >
                                            البريد الإلكتروني
                                        </label>
                                        <input
                                            id="recovery-email"
                                            dir="ltr"
                                            type="email"
                                            required
                                            autoComplete="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="user@outwinstudio.com"
                                            style={{ textAlign: 'right' }}
                                            className="w-full bg-studio-surface-container-high border border-studio-outline-variant rounded-xl py-3.5 px-4 font-studio-body-md text-studio-body-md text-studio-on-surface focus:outline-none focus:border-studio-primary focus:ring-2 focus:ring-studio-primary/20 transition-all placeholder:text-studio-on-surface-variant/40"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isSendingRecovery}
                                        className="w-full bg-studio-primary text-studio-on-primary font-studio-title-lg text-studio-body-lg font-bold py-3.5 rounded-xl flex justify-center items-center gap-2 hover:bg-studio-primary-fixed transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {isSendingRecovery ? 'جارٍ إرسال الرابط...' : 'إرسال رابط الاستعادة'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsResetMode(false)}
                                        className="font-studio-label-md text-studio-primary hover:text-studio-primary-fixed hover:underline transition-colors"
                                    >
                                        العودة لتسجيل الدخول
                                    </button>
                                </form>
                            )
                        )}
                    </div>

                    {/* Bottom info */}
                    <div className="px-8 pb-6 border-t border-studio-outline-variant/40 pt-4 bg-studio-surface-container-low/50">
                        <p className="font-studio-label-md text-[11px] text-studio-on-surface-variant/60 leading-relaxed text-center">
                            الوصول مقسّم حسب الدور — مدير استوديو · مدير حسابات · إدارة
                        </p>
                    </div>
                </div>

                {/* Version badge */}
                <div className="text-center mt-6">
                    <span className="font-studio-label-md text-[11px] text-studio-on-surface-variant/40 tracking-wider">
                        v2.0 · Studio Admin Panel
                    </span>
                </div>
            </div>
        </div>
    )
}

export default Page
