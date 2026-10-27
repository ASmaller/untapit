'use client'

import { getCategoriesByGroup } from "@/services/categoryService";
import { Category } from "@prisma/client";
import { useEffect, useState } from "react";
import NewCategoryField from "./newCategoryField";
import CategoryListItem from "./categoryListItem";

export default function CategoryList(props: { group: string }) {
    const { group } = props;
    const [categories, setCategories] = useState<Category[]>([]);

    function fetchCategories() {
        getCategoriesByGroup(group).then((res) => {
            if (res) setCategories(res);
        })
    }

    useEffect(() => {
        fetchCategories();
    }, []);

    return (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-950">Categories</h2>
                    <p className="mt-1 text-sm text-slate-500">Organize and sort the group's categories.</p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                    {categories.length}
                </span>
            </div>
            <div className="space-y-3">
                <NewCategoryField key={"new"} group={group} onSaved={fetchCategories}></NewCategoryField>
                {categories.map((category: Category) =>
                    <CategoryListItem key={category.name} category={category} group={group} onSaved={fetchCategories}></CategoryListItem>
                )}
            </div>
        </section>
    );
}