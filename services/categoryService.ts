'use server'

import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function getCategories(groupName: string) {
    const categories = await prisma.category.findMany({
        where: { groupName },
    });
    return categories;
}

export async function getCategoriesByGroup(groupName: string) {
    try {
        const categories = await prisma.category.findMany({
            where: { groupName },
            orderBy: [
                { name: 'desc' },
            ]
        });
        return categories;
    } catch (error) {
        console.log("No categories found for", groupName, error);
    }
}

export async function addCategory(name: string, groupName: string) {
    const category = await prisma.category.create({
        data: {
            name,
            group: { connect: { name: groupName } },
            filterPriority: 1,
            displayPriority: 1
        }
    });
    return category;
}

export async function updateCategory(name: string, groupName: string, categoryData: Prisma.CategoryUpdateInput) {
    const category = await prisma.category.update({
        where: { name_groupName: { name, groupName } },
        data: categoryData
    });
    return category;
}

export async function deleteCategory(name: string, groupName: string) {
    const category = await prisma.category.delete({
        where: { name_groupName: { name, groupName } }
    });
    return category;
}


export async function deleteCategoriesInGroup(groupName: string) {
    const category = await prisma.category.deleteMany({
        where: { groupName }
    });
    return category;
}