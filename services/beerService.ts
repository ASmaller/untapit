'use server'

import { prisma } from '@/lib/prisma';
import { Beer } from '@prisma/client';
import { scrapeBeer } from './scraperService';

export async function getBeers() {
    const beer = await prisma.beer.findMany();
    return beer;
}

export async function getBeersByGroup(group: string) {
    const result = await prisma.beersInGroup.findMany({
        where: {
            groupName: group,
        },
        include: {
            beer: true,
        },
    });

    const beers = result.map((item) => item.beer);
    return beers;
}

export async function getBeerByUrl(beerUrl: string) {
    const beer = await prisma.beer.findUnique({
        where: {
            url: beerUrl
        }
    });
    return beer;
}

export async function upsertBeer(
    beerUrl: string,
    groupName: string
): Promise<Beer> {
    const beerData = await scrapeBeer(beerUrl);

    const beer = await prisma.beer.upsert({
        where: {
            url: beerUrl,
        },
        update: {
            ...beerData,
            beersInGroups: {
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
        create: {
            ...beerData,
            beersInGroups: {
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
    });

    console.log(`Beer ${beer.name} (${beer.url}) has been upserted.`);

    return beer;
}

export async function removeBeerFromGroup(beerUrl: string, groupName: string) {
    await prisma.beersInGroup.deleteMany({
        where: {
            groupName,
            beerUrl,
        },
    });

    if (await prisma.beersInGroup.count({ where: { beerUrl } }) === 0) {
        await deleteBeer(beerUrl);
    }
}

async function deleteBeer(beerUrl: string) {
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
/*
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
export async function updateGroupsBeer(group: string) {
 
    const beers = await prisma.groupedBeers.findMany({
        where: {
            group
        }
    })
 
    for (const beer of beers) {
        updateBeer(beer.url);
        await wait(1500);
    }
    const data = await scrapeBeer(group);
    const beer = await prisma.beer.update({
        where: {
            url: group
        },
        data
    })
}
*/
