'use client';

import { addCategory } from "@/services/categoryService";
import { useState } from "react";

type NewCategoryFieldProps = {
    group: string,
    onSaved: (message: string) => void | Promise<void>,
};

export default function NewCategoryField({ group, onSaved }: NewCategoryFieldProps) {
    const [name, setName] = useState<string>("");

    async function saveCategory() {
        await addCategory(name.trim(), group);
        await onSaved("Category added");
        setName("");
    }

    return (
        <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/60 p-4 text-slate-900">
            <form
                onSubmit={async (e) => {
                    e.preventDefault();
                    if (name.trim().length > 0) await saveCategory();
                }}
                className="flex flex-col gap-3 sm:flex-row"
            >
                <input
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    type="text"
                    name="categoryName"
                    aria-label="Category name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={'Non alcoholic'}
                />
                <button className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2" type="submit">Add category</button>
            </form>
        </div>
    );
}