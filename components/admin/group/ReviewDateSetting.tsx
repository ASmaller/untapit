'use client'

import { setReviewDateThreshold } from "@/services/groupSettingsService";
import { FormEvent, useState } from "react";

type ReviewDateSettingProps = {
    group: string;
    initialDate: string | null;
};

export default function ReviewDateSetting({ group, initialDate }: ReviewDateSettingProps) {
    const [date, setDate] = useState(initialDate ?? "");
    const [error, setError] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    async function saveDate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setSaved(false);
        setIsSaving(true);
        try {
            await setReviewDateThreshold(group, date || null);
            setSaved(true);
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "Could not save the review cutoff date.");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-xl font-bold tracking-tight text-slate-950">Recent reviews</h2>
            <p className="mt-1 text-sm text-slate-500">
                Show reviews from this date onward. Leave the date empty to show all reviews.
            </p>
            <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={saveDate}>
                <label className="grid gap-1 text-sm font-medium text-slate-700">
                    Review cutoff date
                    <input
                        className="rounded-lg border border-slate-300 px-3 py-2"
                        type="date"
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                    />
                </label>
                <button
                    className="rounded-lg bg-amber-500 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                    type="submit"
                    disabled={isSaving}
                >
                    {isSaving ? "Saving…" : "Save cutoff"}
                </button>
                {saved && <p role="status" className="text-sm text-green-700">Review cutoff saved.</p>}
                {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            </form>
        </section>
    );
}
