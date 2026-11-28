"use client"


import { fetchAPI } from "@/src/utils/apiService";
import { AlertTriangle, Eye, EyeOff, LoaderCircle, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { SubmitEvent, useState } from "react";

import { useRouter } from "next/navigation";
import { Alert, AlertDescription } from "@/src/components/ui/alert";
import { Label } from "@/src/components/ui/label";
import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";


export default function AuthPage() {

    const [showPassword, setShowPassword] = useState(false)
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState('')
    const router = useRouter();

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        setError("");
        setIsPending(true);

        try {
            const formData = new FormData(event.currentTarget);
            const email = formData.get("email");
            const password = formData.get("password");
            const endPoint = "auth/login";
            const payload = { email, password };

            const res = await fetchAPI({
                endPoint,
                method: "POST",
                data: payload,
                setError,
            });
            if (res.success) {
                router.replace("/"); // go to home
                router.refresh();    // re-fetch server components with the new cookie
                return;              // keep the button in "Signing in..." while navigating
            }

            await new Promise((resolve) => {
                window.setTimeout(resolve, 100);
            });


        } catch {
            setError("Invalid email or password");
        } finally {
            setIsPending(false);
        }


    }




    return (
        <div className="space-y-8">
            {/* head */}
            <div className="space-y-2">
                <p className="font-heading text-xs font-semibold uppercase tracking-widest text-secondary-hover">
                    Welcome back
                </p>

                <h2 className="font-heading text-3xl font-semibold tracking-tight">
                    Sign in to your account
                </h2>
                <p className="text-sm text-muted-foreground">
                    Enter your details to access the admin portal.
                </p>
            </div>

            {error ? (
                <Alert variant="destructive">
                    <AlertTriangle
                        className="size-4"
                        aria-hidden="true"
                    />

                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : null}

            <form className="space-y-5"
                onSubmit={handleSubmit}
            >

                <div className="space-y-2">

                    <Label htmlFor="email">Email address</Label>
                    <div className="relative">

                        <Mail
                            aria-hidden="true"
                            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="admin@buildco.com.au"
                            className="h-11 pl-10"
                            required
                        //   disabled={isPending}
                        />

                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-4">
                        <Label htmlFor="password">Password</Label>
                    </div>

                    <div className="relative">
                        <Lock
                            aria-hidden="true"
                            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        />

                        <Input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            className="h-11 px-10"
                            required
                            disabled={isPending}
                        />



                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 size-9 -translate-y-1/2 text-muted-foreground"
                            onClick={() => setShowPassword((current) => !current)}
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            aria-pressed={showPassword}
                            disabled={isPending}
                        >
                            {showPassword ? (
                                <EyeOff
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Eye
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            )}
                        </Button>
                    </div>
                    <Button
                        asChild
                        variant="link"
                        className="h-auto p-0 font-sans text-sm flex flex-col items-end"
                    >
                        <Link href="/forgot-password">
                            Forgot password?
                        </Link>
                    </Button>
                </div>

                <Button
                    type="submit"
                    size="mobile"
                    className="w-full"
                    disabled={isPending}
                >
                    {isPending ? (
                        <>
                            <LoaderCircle
                                className="size-4 animate-spin"
                                aria-hidden="true"
                            />
                            Signing in...
                        </>
                    ) : (
                        "Sign in"
                    )}
                </Button>


            </form>

            <p className="text-center text-xs leading-5 text-muted-foreground">
                Access is restricted to BuildCo administrators.
                Contact the developer if you need an account.
            </p>
        </div>
    )
}
