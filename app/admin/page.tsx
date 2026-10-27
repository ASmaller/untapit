import { verifySession } from "@/lib/session";
import Link from "next/link";

export default async function adminPage() {
    const session = await verifySession()

    return (
        <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
                <header className="mb-8">
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
                        TapIT / Admin
                    </p>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                        Choose a group
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                        Select a group to manage its beers and categories.
                    </p>
                </header>

                {session.groups.length > 0 ? (
                    <nav aria-label="Admin groups" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {session.groups.map((group) => (
                            <Link
                                key={group}
                                href={`/admin/${group}`}
                                className="group flex min-h-32 items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
                            >
                                <span className="min-w-0">
                                    <span className="block text-lg font-bold capitalize text-slate-950 transition group-hover:text-amber-800">
                                        {group}
                                    </span>
                                    <span className="mt-1 block text-sm text-slate-500">
                                        Manage group
                                    </span>
                                </span>
                                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-lg font-semibold text-amber-800 transition group-hover:bg-amber-500 group-hover:text-white">
                                    →
                                </span>
                            </Link>
                        ))}
                    </nav>
                ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <h2 className="text-lg font-semibold text-slate-900">No groups available</h2>
                        <p className="mt-2 text-sm text-slate-500">
                            Your account does not currently have any admin groups.
                        </p>
                    </div>
                )}
            </div>
        </main>
    );
}