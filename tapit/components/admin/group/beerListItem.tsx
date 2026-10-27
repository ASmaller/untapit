'use client';

import { useEffect, useState } from "react";
import { Stars } from "@/components/stars";
import { upsertBeer, removeBeerFromGroup } from "@/services/beerService";
import { Beer } from "@prisma/client";

type Props = {
    beer: Beer,
    group: string,
    onSaved: () => void,
};

export default function BeerListItem({ beer, group, onSaved }: Props) {
    const [url, setUrl] = useState(beer.url);

    useEffect(() => {
        setUrl(beer.url);
    }, [beer.url]);

    function saveBeer(inputUrl: string) {
        const trimmedUrl = inputUrl.trim();
        if (!trimmedUrl) return;

        upsertBeer(trimmedUrl, group);
        onSaved();
        setUrl('');
    }

    function removeBeer() {
        removeBeerFromGroup(beer.url, group);
        onSaved();
    }

    const displayRating = Number.isFinite(beer.rating) ? beer.rating : 0;

    return (
        <article className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-3.5 text-slate-900 shadow-sm transition hover:border-amber-200 hover:shadow-md sm:p-4">
            <img
                src={beer.image || '/beer.png'}
                alt={beer.name}
                className="h-24 w-24 shrink-0 rounded-xl bg-slate-100 object-cover ring-1 ring-slate-200 sm:h-28 sm:w-28"
            />

            <div className="min-w-0 flex-1">
                <div>
                    <form onSubmit={(e) => {
                        e.preventDefault();
                        if (e.nativeEvent.submitter?.id === 'remove') {
                            removeBeer();
                            return;
                        }
                        saveBeer(url);
                    }}>
                        <a href={url} className="text-base font-bold leading-6 text-slate-950 decoration-amber-500 decoration-2 underline-offset-4 transition hover:text-amber-800 hover:underline">
                            {beer.name}
                        </a>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {beer.type ? <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{beer.type}</span> : null}
                            {beer.abv ? <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">{beer.abv}</span> : null}
                        </div>
                        <div className="my-2.5">
                            <Stars rating={displayRating} />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <input className="cursor-pointer rounded-lg bg-amber-500 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2" type="submit" name="save" id="save" value={"Update"} />
                            <input className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2" type="submit" name="remove" id="remove" value={"Remove"} />
                        </div>
                    </form>
                </div>
            </div>
        </article>
    );
}