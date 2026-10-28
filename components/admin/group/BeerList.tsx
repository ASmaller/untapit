'use client'

import { deleteBeersInGroup, getBeersByGroup, updateBeersForGroup } from "@/services/beerService";
import { Beer } from "@prisma/client";
import { useCallback, useEffect, useRef, useState } from "react";
import NewBeerField from "@/components/admin/group/NewBeerField";
import BeerListItem from "@/components/admin/group/BeerListItem";
import ActionNotification from "@/components/admin/group/ActionNotification";

type BeerListProps = {
    group: string;
};

export default function BeerList(props: BeerListProps) {
    const { group } = props;
    const [beers, setBeers] = useState<Beer[]>([]);
    const [notification, setNotification] = useState<string | null>(null);
    const notificationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const fetchBeers = useCallback(async () => {
        const res = await getBeersByGroup(group);
        setBeers(res);
    }, [group]);

    const showNotification = useCallback((message: string) => {
        if (notificationTimeout.current) clearTimeout(notificationTimeout.current);
        setNotification(message);
        notificationTimeout.current = setTimeout(() => setNotification(null), 3000);
    }, []);

    const handleSaved = useCallback(async (message: string) => {
        await fetchBeers();
        showNotification(message);
    }, [fetchBeers, showNotification]);

    async function removeBeers() {
        await deleteBeersInGroup(group);
        await handleSaved("Beers removed");
    }

    async function updateBeers() {
        await updateBeersForGroup(group);
        await handleSaved("Beers updated");
    }

    useEffect(() => {
        let isCurrent = true;

        getBeersByGroup(group).then((res) => {
            if (isCurrent) setBeers(res);
        });

        return () => {
            isCurrent = false;
        };
    }, [group]);

    useEffect(() => () => {
        if (notificationTimeout.current) clearTimeout(notificationTimeout.current);
    }, []);

    return (
        <>
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-950">Beers</h2>
                        <p className="mt-1 text-sm text-slate-500">Manage this groups beer list.</p>
                    </div>
                    <button className="cursor-pointer ml-auto mr-0 rounded-lg bg-amber-500 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2" type="button" onClick={updateBeers}>Update beers</button>
                    <button className="cursor-pointer ml-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2" type="button" onClick={removeBeers}>Clear beers</button>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                        {beers.length}
                    </span>
                </div>
                <div className="space-y-3">
                    <NewBeerField key={"new"} group={group} onSaved={handleSaved}></NewBeerField>
                    {beers.map((beer: Beer) =>
                        <BeerListItem key={beer.url} beer={beer} group={group} onSaved={handleSaved}></BeerListItem>
                    )}
                </div>
            </section>
            <ActionNotification message={notification} />
        </>
    )
}