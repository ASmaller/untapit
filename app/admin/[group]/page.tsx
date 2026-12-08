'use server'
import BeerList from '@/components/admin/group/BeerList';
import CategoryList from '@/components/admin/group/CategoryList';
import ReviewDateSetting from '@/components/admin/group/ReviewDateSetting';
import { verifySession } from '@/lib/session';
import { getReviewDateThreshold } from '@/services/groupSettingsService';
import { redirect } from 'next/dist/client/components/navigation';
import Link from 'next/link';

export default async function Page(props: {
    params: Promise<{ group: string }>;
}) {
    // AUTHENTICATION
    const session = await verifySession()
    const params = await props.params;
    const { group } = params;
    if (session.groups.includes(group) === false) {
        redirect('/admin');
    }
    const reviewDateThreshold = await getReviewDateThreshold(group);

    return (
        <main className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <header className="mb-8">
                    <Link className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-700"
                        href='/admin'>
                        UntapIT / Admin
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                        Manage {group}
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                        Update the beers, categories, and review cutoff shown for this group.
                    </p>
                </header>

                <ReviewDateSetting group={group} initialDate={reviewDateThreshold} />
                <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                    <BeerList group={group} />
                    <CategoryList group={group} />
                </div>
            </div>
        </main>
    )
}