import Link from "next/link";
import { Stars } from "./stars";

type Props = {
    name: string;
    url: string;
    image_url: string;
    brewery: string;
    type: string;
    abv: string;
    rating: number;
};

export function BeerCard({ name, url, image_url, brewery, type, abv, rating }: Props) {
    return (
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
            <img
                src={image_url}
                alt={name}
                className="h-35 w-35 rounded-xl border border-slate-200 object-cover"
            />

            <div className="min-w-0 flex-1 space-y-2">
                <div className="space-y-1">
                    <Link href={url} className="text-2xl font-semibold leading-snug text-slate-900">{name}</Link>
                    <p className="truncate text-sm text-slate-600">{brewery}</p>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-500">
                    <span className="rounded-full bg-slate-100 px-2 py-1">{type}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-1">{abv}</span>
                </div>

                <Stars
                    rating={rating}
                />
            </div>

        </div>
    );
}