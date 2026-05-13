import Link from "next/link";
import { redirect } from "next/navigation";

import { signupAction } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth";

type Props = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignupPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  const params = (await searchParams) ?? {};
  const error = typeof params.error === "string" ? params.error : "";

  return (
    <div className="mx-auto flex min-h-[calc(100vh-180px)] max-w-7xl items-center px-6 py-16">
      <div className="grid w-full gap-10 rounded-[36px] border border-white/10 bg-white/5 p-8 md:grid-cols-2 md:p-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">
            Customer onboarding
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Create your MyMoni account</h1>
          <p className="mt-4 max-w-xl text-base leading-8 text-zinc-300">
            Get a dashboard for requesting quotes, completing KYC, and tracking every
            escrow milestone in one place.
          </p>
        </div>

        <form action={signupAction} className="space-y-5 rounded-3xl border border-white/10 bg-[#09111e] p-6">
          <div>
            <label htmlFor="fullName" className="mb-2 block text-sm text-zinc-300">
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              required
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-emerald-300/40"
              placeholder="Jane Doe"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm text-zinc-300">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-emerald-300/40"
                placeholder="jane@mymoni.app"
              />
            </div>
            <div>
              <label htmlFor="phone" className="mb-2 block text-sm text-zinc-300">
                Phone
              </label>
              <input
                id="phone"
                name="phone"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-emerald-300/40"
                placeholder="+234..."
              />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="country" className="mb-2 block text-sm text-zinc-300">
                Country
              </label>
              <input
                id="country"
                name="country"
                required
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-emerald-300/40"
                placeholder="Nigeria"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm text-zinc-300">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-emerald-300/40"
                placeholder="Minimum 8 characters"
              />
            </div>
          </div>

          {error ? (
            <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {error}
            </div>
          ) : null}

          <button className="w-full rounded-full bg-emerald-400 px-5 py-3 font-semibold text-slate-900 transition hover:bg-emerald-300">
            Create account
          </button>

          <p className="text-sm text-zinc-400">
            Already onboarded?{" "}
            <Link href="/login" className="font-semibold text-emerald-200">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
