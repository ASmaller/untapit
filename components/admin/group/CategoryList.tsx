'use client'

import { deleteCategoriesInGroup, getCategoriesByGroup } from "@/services/categoryService";
import { Category } from "@prisma/client";
import { useCallback, useEffect, useRef, useState } from "react";
import NewCategoryField from "./NewCategoryField";
import CategoryListItem from "./CategoryListItem";
import ActionNotification from "./ActionNotification";

type CategoryListProps = {
    group: string;
};

export default function CategoryList(props: CategoryListProps) {
    const { group } = props;
    const [categories, setCategories] = useState<Category[]>([]);
    const [notification, setNotification] = useState<string | null>(null);
    const notificationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const fetchCategories = useCallback(async () => {
        const res = await getCategoriesByGroup(group);
        if (res) setCategories(res);
    }, [group]);

    const showNotification = useCallback((message: string) => {
        if (notificationTimeout.current) clearTimeout(notificationTimeout.current);
        setNotification(message);
        notificationTimeout.current = setTimeout(() => setNotification(null), 3000);
    }, []);

    const handleSaved = useCallback(async (message: string) => {
        await fetchCategories();
        showNotification(message);
    }, [fetchCategories, showNotification]);

    async function removeCategories() {
        await deleteCategoriesInGroup(group);
        await handleSaved("Categories removed");
    }

    useEffect(() => {
        let isCurrent = true;

        getCategoriesByGroup(group).then((res) => {
            if (isCurrent && res) setCategories(res);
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
                        <h2 className="text-xl font-bold tracking-tight text-slate-950">Categories</h2>
                        <p className="mt-1 text-sm text-slate-500">Organize and sort the groups categories.</p>
                    </div>
                    <button className="cursor-pointer ml-auto rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2" type="button" onClick={removeCategories}>Clear categories</button>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                        {categories.length}
                    </span>
                </div>
                <div className="space-y-3">
                    <NewCategoryField key={"new"} group={group} onSaved={handleSaved}></NewCategoryField>
                    {categories.map((category: Category) =>
                        <CategoryListItem
                            key={JSON.stringify([
                                category.name,
                                category.displayPriority,
                                category.filterPriority,
                                category.keywords,
                            ])}
                            category={category}
                            group={group}
                            onSaved={handleSaved}
                        />
                    )}
                </div>
            </section>
            <ActionNotification message={notification} />
        </>
    );
}