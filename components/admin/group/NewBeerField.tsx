'use client';

import { useState } from "react";
import { upsertBeer } from "@/services/beerService";

type NewBeerFieldProps = {
    group: string,
    onSaved: (message: string) => void | Promise<void>,
};

export default function NewBeerField({ group, onSaved }: NewBeerFieldProps) {
    const [url, setUrl] = useState('');

    async function saveBeer(inputUrl: string) {
        const trimmedUrl = inputUrl.trim();
        if (!trimmedUrl) return;

        await upsertBeer(trimmedUrl, group);
        await onSaved("Beer added");
        setUrl('');
    }

    return (
        <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/60 p-4 text-slate-900">
            <form
                onSubmit={async (e) => {
                    e.preventDefault();
                    await saveBeer(url);
                }}
                className="flex flex-col gap-3 sm:flex-row"
            >
                <input
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    type="text"
                    name="beerUrl"
                    aria-label="Beer URL"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder={'https://untappd.com/b/.../...'}
                />
                <button className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2" type="submit">Add beer</button>
            </form>
        </div>
    );
}