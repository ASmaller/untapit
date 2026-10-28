import type { ReactNode } from "react";

type AdminGroupSectionProps = {
    title: string;
    description: string;
    count: number;
    children: ReactNode;
};

export default function AdminGroupSection({ title, description, count, children }: AdminGroupSectionProps) {
    return (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-950">{title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{description}</p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                    {count}
                </span>
            </div>
            <div className="space-y-3">{children}</div>
        </section>
    );
}
