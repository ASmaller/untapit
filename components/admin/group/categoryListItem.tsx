'use client';

import { useEffect, useId, useState, type FormEvent } from "react";
import { deleteCategory, updateCategory } from "@/services/categoryService";
import { Category } from "@prisma/client";

type Props = {
    category: Category;
    group: string;
    onSaved: () => void | Promise<void>;
};

function HelpTooltip({ text }: { text: string }) {
    const id = useId();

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

type CategoryFieldProps = {
    label: string;
    value: string | number;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: "text" | "number";
    min?: number;
    helpText?: string;
};

function CategoryField({
    label,
    value,
    onChange,
    placeholder,
    type = "text",
    min,
    helpText,
}: CategoryFieldProps) {
    const inputId = useId();

    return (
        <div className="space-y-1">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                <label htmlFor={inputId}>{label}</label>
                {helpText ? <HelpTooltip text={helpText} /> : null}
            </span>
            <input
                id={inputId}
                type={type}
                min={min}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}

export default function CategoryListItem({ category, group, onSaved }: Props) {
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

    async function saveCategory() {
        const trimmedName = name.trim();
        const sanitizedKeywords = keywordsText
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean);

        if (!trimmedName) return;

        await updateCategory(category.name, group, {
            name: trimmedName,
            displayPriority,
            filterPriority,
            keywords: sanitizedKeywords,
        });
        await onSaved();
    }

    async function removeCategory() {
        await deleteCategory(category.name, group);
        await onSaved();
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        await saveCategory();
    }

    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm transition hover:border-amber-200 hover:shadow-md sm:p-5">
            <form
                onSubmit={handleSubmit}
                className="grid gap-3 sm:grid-cols-2"
            >
                <CategoryField
                    label="Category name"
                    value={name}
                    onChange={setName}
                    placeholder="Non alcoholic"
                />
                <CategoryField
                    label="Keywords"
                    value={keywordsText}
                    onChange={setKeywordsText}
                    placeholder="craft, seasonal, local"
                    helpText="Comma-separated list of beer styles. Beers whose type contains one of these words are assigned to this category."
                />
                <CategoryField
                    label="Display Priority"
                    type="number"
                    min={1}
                    value={displayPriority}
                    onChange={(value) => setDisplayPriority(Number(value) || 1)}
                    helpText="Controls the order categories appear on the page. Lower numbers appear earlier."
                />
                <CategoryField
                    label="Filter Priority"
                    type="number"
                    min={1}
                    value={filterPriority}
                    onChange={(value) => setFilterPriority(Number(value) || 1)}
                    helpText="When a beer matches multiple categories, the category with the higher number is checked first."
                />

                <button
                    type="submit"
                    className="self-end rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
                >
                    Save
                </button>

                <button
                    type="button"
                    onClick={removeCategory}
                    className="self-end rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                >
                    Remove
                </button>
            </form>
        </article>
    );
}
