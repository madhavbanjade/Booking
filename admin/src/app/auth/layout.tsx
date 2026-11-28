import { ReactNode } from "react";
import { HardHat} from "lucide-react";


interface AuthLayoutProps{
    children: ReactNode;
}


export default function AuthLayout({children}: Readonly<AuthLayoutProps>){
    return (
        <main className="grid min-h-svh bg-background lg:grid-cols-2">
            {/* left side */}
            <section className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">

                 <div
                aria-hidden="true"
                   className="pointer-events-none absolute inset-0 opacity-10 [background-image:linear-gradient(135deg,transparent_48%,white_49%,white_50%,transparent_51%)] [background-size:2.25rem_2.25rem]"
                /> 


                <div className="relative z-10 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-background text-primary">
            {/* change to this with your real logo */}
            <HardHat
              className="size-5"
              aria-hidden="true"
            />
          </div>

          <span className="font-heading text-xl font-bold">
            BuildCo
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-5">
          <p className="font-heading text-xs font-bold uppercase tracking-widest text-secondary">
            BuildCo Admin
          </p>

          <h1 className="font-heading text-4xl font-bold tracking-tight xl:text-5xl xl:leading-tight">
            Manage every booking in one place
          </h1>

          <p className="max-w-md text-base leading-7 text-primary-foreground/75">
            Review service requests, keep customers updated and
            stay on top of every construction job.
          </p>
        </div>

        <p className="relative z-10 text-xs text-primary-foreground/60">
          © 2026 BuildCo. All rights reserved.
        </p>

            </section>
            {/* right side */}
            <section className="flex min-h-svh flex-col bg-card">
  <div className="flex items-center gap-3 p-6 lg:hidden">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <HardHat
              className="size-5"
              aria-hidden="true"
            />
          </div>

          <span className="font-heading text-xl font-bold text-primary">
            BuildCo
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 md:px-12">
          <div className="w-full max-w-md">
            {children}
          </div>
        </div>
            </section>
        </main>
       
    )
}
