'use server'

import { verifySession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getReviewDateThreshold(groupName: string): Promise<string | null> {
    const group = await prisma.group.findUnique({
        where: { name: groupName },
        select: { reviewDateThreshold: true },
    });

    return group?.reviewDateThreshold?.toISOString().slice(0, 10) ?? null;
}

export async function setReviewDateThreshold(groupName: string, date: string | null): Promise<string | null> {
    const session = await verifySession();
    if (!session.groups.includes(groupName)) {
        throw new Error('You are not authorized to update this group.');
    }

    let reviewDateThreshold: Date | null = null;
    if (date !== null) {
        const parsedDate = new Date(`${date}T00:00:00.000Z`);
        const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
            && date.slice(0, 4) !== '0000'
            && Number.isFinite(parsedDate.getTime())
            && parsedDate.toISOString().slice(0, 10) === date;
        if (!isValidDate) {
            throw new Error('Enter a valid review cutoff date.');
        }
        reviewDateThreshold = parsedDate;
    }

    await prisma.group.upsert({
        where: { name: groupName },
        create: { name: groupName, reviewDateThreshold },
        update: { reviewDateThreshold },
    });

    revalidatePath(`/${groupName}`);
    return date;
}
