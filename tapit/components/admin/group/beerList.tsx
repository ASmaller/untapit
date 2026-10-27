'use client'

import { getBeersByGroup } from "@/services/beerService";
import { Beer } from "@prisma/client";
import { useEffect, useState } from "react";
import NewBeerField from "@/components/admin/group/newBeerField";
import BeerListItem from "@/components/admin/group/beerListItem";

export default function BeerList(props: { group: string }) {
    const { group } = props;
    const [beers, setBeers] = useState<Beer[]>([]);

    function fetchBeers() {
        getBeersByGroup(group).then((res) => {
            setBeers(res);
        })
    }

    useEffect(() => {
        fetchBeers();
    }, []);

    return (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-950">Beers</h2>
                    <p className="mt-1 text-sm text-slate-500">Manage this group's beer list.</p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                    {beers.length}
                </span>
            </div>
            <div className="space-y-3">
                <NewBeerField key={"new"} group={group} onSaved={fetchBeers}></NewBeerField>
                {beers.map((beer: Beer) =>
                    <BeerListItem key={beer.url} beer={beer} group={group} onSaved={fetchBeers}></BeerListItem>
                )}
            </div>
        </section>
    )
}