'use client';

import { addCategory } from "@/services/categoryService";
import { useState } from "react";

type Props = {
    group: string,
    onSaved: () => void,
};

export default function NewCategoryField({ group, onSaved }: Props) {
    const [name, setName] = useState<string>("");

    function saveCategory() {
        addCategory(name, group);
        onSaved();
    }

    return (
        <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/60 p-4 text-slate-900">
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (name.length > 0) saveCategory();
                }}
                className="flex flex-col gap-3 sm:flex-row"
            >
                <input
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    type="text"
                    name="url"
                    id="url"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={'Non alcoholic'}
                />
                <input className="cursor-pointer rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2" type="submit" name="save" id="save" value={"Add category"} />
            </form>
        </div>
    );
}