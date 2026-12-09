import { ReactNode } from "react";
import Image from "next/image";


interface AuthLayoutProps{
    children: ReactNode;
}


export default function AuthLayout({children}: Readonly<AuthLayoutProps>){
    return (
        <main className="grid min-h-svh bg-background lg:grid-cols-2">
            {/* left side */}
            <section className="relative hidden overflow-hidden bg-band p-12 text-on-band lg:flex lg:flex-col lg:justify-between">

                 <div
                aria-hidden="true"
                   className="pointer-events-none absolute inset-0 opacity-10 [background-image:linear-gradient(135deg,transparent_48%,var(--color-on-band)_49%,var(--color-on-band)_50%,transparent_51%)] [background-size:2.25rem_2.25rem]"
                /> 


                <div className="relative z-10 flex items-center gap-3">
          <Image src="/brand/favicon.svg" alt="" width={40} height={40} unoptimized className="size-10" />

          <span className="font-heading text-xl font-bold">
            BuildCo
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-5">
          <p className="text-sm font-semibold text-secondary">
            BuildCo Admin
          </p>

          <h1 className="font-heading text-4xl font-bold tracking-tight xl:text-5xl xl:leading-tight">
            Manage every booking in one place
          </h1>

          <p className="max-w-md text-base leading-7 text-on-band-muted">
            Review service requests, keep customers updated and
            stay on top of every construction job.
          </p>
        </div>

        <p className="relative z-10 text-xs text-on-band-muted">
          © 2026 BuildCo
        </p>

            </section>
            {/* right side */}
            <section className="flex min-h-svh flex-col bg-card">
  <div className="flex items-center gap-3 p-6 lg:hidden">
          <Image src="/brand/favicon.svg" alt="" width={40} height={40} unoptimized className="size-10" />

          <span className="font-heading text-xl font-bold text-primary">
            BuildCo
          </span>
        </div>

        <div className="flex flex-1 items-start justify-center px-4 pb-10 pt-4 sm:items-center sm:px-8 sm:py-10 md:px-12">
          <div className="w-full max-w-md">
            {children}
          </div>
        </div>
            </section>
        </main>
       
    )
}
