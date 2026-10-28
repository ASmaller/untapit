'use server'

import { prisma } from '@/lib/prisma';
import { Beer } from '@prisma/client';
import { scrapeBeerDetails } from './scraperService';

export async function getAllBeers() {
    const beers = await prisma.beer.findMany();
    return beers;
}

export async function getBeersByGroup(groupName: string) {
    const beerGroupEntries = await prisma.beersInGroup.findMany({
        where: {
            groupName,
        },
        include: {
            beer: true,
        },
    });

    const beers = beerGroupEntries.map((beerGroupEntry) => beerGroupEntry.beer);
    return beers;
}

export async function getBeerByUrl(beerUrl: string) {
    const matchingBeer = await prisma.beer.findUnique({
        where: {
            url: beerUrl
        }
    });
    return matchingBeer;
}

export async function upsertBeer(
    beerUrl: string,
    groupName: string
): Promise<Beer> {
    const beerData = await scrapeBeerDetails(beerUrl);

    const savedBeer = await prisma.beer.upsert({
        where: {
            url: beerUrl,
        },
        update: {
            ...beerData,
            beersInGroups: {
                connectOrCreate: {
                    where: {
                        groupName_beerUrl: {
                            groupName,
                            beerUrl,
                        },
                    },
                    create: {
                        group: {
                            connectOrCreate: {
                                where: { name: groupName },
                                create: { name: groupName },
                            },
                        },
                    },
                },
            },
        },
        create: {
            ...beerData,
            beersInGroups: {
                connectOrCreate: {
                    where: {
                        groupName_beerUrl: {
                            groupName,
                            beerUrl,
                        },
                    },
                    create: {
                        group: {
                            connectOrCreate: {
                                where: { name: groupName },
                                create: { name: groupName },
                            },
                        },
                    },
                },
            },
        },
    });
    return savedBeer;
}

export async function removeBeerFromGroup(beerUrl: string, groupName: string) {
    await prisma.beersInGroup.deleteMany({
        where: {
            groupName,
            beerUrl,
        },
    });

    if (await prisma.beersInGroup.count({ where: { beerUrl } }) === 0) {
        await deleteBeerByUrl(beerUrl);
    }
}

async function deleteBeerByUrl(beerUrl: string) {
    await prisma.beer.delete({
        where: {
            url: beerUrl,
        },
    });
}

export async function deleteBeersInGroup(groupName: string) {
    const beersInGroup = await prisma.beersInGroup.findMany({
        where: {
            groupName,
        },
    });

    for (const beerInGroup of beersInGroup) {
        await removeBeerFromGroup(beerInGroup.beerUrl, groupName);
    }
}

const delay = (durationMs: number) => new Promise((resolve) => setTimeout(resolve, durationMs));
export async function updateBeersForGroup(groupName: string): Promise<boolean> {

    const beers = await getBeersByGroup(groupName);

    for (const beer of beers) {
        await upsertBeer(beer.url, groupName);
        await delay(1500);
    }

    return true;
}
