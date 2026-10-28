import { Stars } from '@/components/stars'
import Image from 'next/image';
import Link from 'next/link';
type Props = {
    avatar_name: string,
    avatar_url: string,
    beer_name: string,
    beer_brewery: string,
    beer_url: string,
    rating: number,
    venue: string,
    date: string,
    photo?: string
}

export function ReviewCard({ avatar_name, avatar_url, beer_name, beer_brewery, beer_url, rating, venue, photo }: Props) {

    return (
        <article className="flex min-w-90 h-48 flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm ring-1 ring-slate-100 sm:p-5 md:flex-row md:items-start md:gap-5 md:p-6">
            <div className="flex shrink-0 items-center gap-3 md:flex-col md:items-start md:gap-3">
                <Image
                    src={avatar_url}
                    alt={avatar_name}
                    className="h-16 w-16 rounded-full border border-slate-200 object-cover shadow-sm"
                    width={16 * 4}
                    height={16 * 4}
                />
                <Image
                    src={beer_url}
                    alt={beer_name}
                    className="h-16 w-16 rounded-2xl border border-slate-200 object-cover shadow-sm"
                    width={16 * 4}
                    height={16 * 4}
                />
            </div>

            <div className="flex min-w-50 flex-1 flex-col">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                        <p className="text-xl font-semibold text-slate-900 break-all">
                            <Link href={"https://untappd.com/user/" + avatar_name}>{avatar_name}</Link> tried <span className="text-indigo-600 break-normal">{beer_name}</span>
                        </p>
                        <p className="text-sm text-slate-600">
                            from <span className="font-medium text-slate-900">{beer_brewery}</span> at {venue}
                        </p>
                    </div>
                </div>
                <Stars
                    rating={rating}
                />
            </div>

            {
                photo ? (
                    <div className="h-full aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                        <Image src={photo} alt="" className="h-full object-cover" width={64 * 4} height={64 * 4} />
                    </div>
                ) : null
            }
        </article >
    );
}