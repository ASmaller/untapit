'use client';

import { useEffect, useId, useState } from "react";
import { deleteCategory, updateCategory } from "@/services/categoryService";
import { Category } from "@prisma/client";

type Props = {
    category: Category;
    group: string;
    onSaved: () => void;
};

function HelpTooltip({ id, text }: { id: string; text: string }) {
    return (
        <span className="group relative inline-flex">
            <button
                type="button"
                aria-label="More information"
                aria-describedby={id}
                className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-300 text-[10px] font-bold leading-none text-slate-500 transition hover:border-amber-500 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
                ?
            </button>
            <span
                id={id}
                role="tooltip"
                className="pointer-events-none absolute left-0 top-full z-20 mt-2 w-56 rounded-lg bg-slate-900 px-3 py-2 text-left text-xs font-medium normal-case leading-5 tracking-normal text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
            >
                {text}
            </span>
        </span>
    );
}

export default function CategoryListItem({ category, group, onSaved }: Props) {
    const tooltipId = useId();
    const [name, setName] = useState(category.name);
    const [displayPriority, setDisplayPriority] = useState(category.displayPriority);
    const [filterPriority, setFilterPriority] = useState(category.filterPriority);
    const [keywordsText, setKeywordsText] = useState((category.keywords ?? []).join(", "));

    useEffect(() => {
        setName(category.name);
        setDisplayPriority(category.displayPriority);
        setFilterPriority(category.filterPriority);
        setKeywordsText((category.keywords ?? []).join(", "));
    }, [category]);

    function saveCategory() {
        const trimmedName = name.trim();
        const sanitizedKeywords = keywordsText
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean);

        if (!trimmedName) return;

        updateCategory(category.name, group, {
            name: trimmedName,
            displayPriority,
            filterPriority,
            keywords: sanitizedKeywords,
        });
        onSaved();
    }

    function removeCategory() {
        deleteCategory(name, group);
        onSaved();
    }

    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm transition hover:border-amber-200 hover:shadow-md sm:p-5">
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (e.nativeEvent.submitter?.id === 'remove') {
                        removeCategory();
                        return;
                    }
                    saveCategory();
                }}
                className="grid gap-3 sm:grid-cols-2"
            >
                <label className="space-y-1">
                    <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                        Category name
                    </span>
                    <input
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Non alcoholic"
                    />
                </label>

                <label className="space-y-1">
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                        Keywords
                        <HelpTooltip
                            id={`${tooltipId}-keywords`}
                            text="Comma-separated list of beer styles. Beers whose type contains one of these words are assigned to this category."
                        />
                    </span>
                    <input
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                        value={keywordsText}
                        onChange={(e) => setKeywordsText(e.target.value)}
                        placeholder="craft, seasonal, local"
                    />
                </label>

                <label className="space-y-1">
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                        Display Priority
                        <HelpTooltip
                            id={`${tooltipId}-display-priority`}
                            text="Controls the order categories appear on the page. Lower numbers appear earlier."
                        />
                    </span>
                    <input
                        type="number"
                        min={1}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                        value={displayPriority}
                        onChange={(e) => setDisplayPriority(Number(e.target.value) || 1)}
                    />
                </label>

                <label className="space-y-1">
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                        Filter Priority
                        <HelpTooltip
                            id={`${tooltipId}-filter-priority`}
                            text="When a beer matches multiple categories, the category with the higher number is checked first."
                        />
                    </span>
                    <input
                        type="number"
                        min={1}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                        value={filterPriority}
                        onChange={(e) => setFilterPriority(Number(e.target.value) || 1)}
                    />
                </label>

                <button
                    type="submit"
                    className="self-end rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
                >
                    Save
                </button>

                <button
                    type="submit"
                    id="remove"
                    className="self-end rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                >
                    Remove
                </button>
            </form>
        </article>
    );
}
