type ActionNotificationProps = {
    message: string | null;
};

export default function ActionNotification({ message }: ActionNotificationProps) {
    if (!message) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed bottom-4 left-1/2 transform -translate-x-1/2 right-4 z-50 rounded-2xl border bg-white border-amber-200 px-4 py-3 text-sm font-medium text-slate-950 shadow-lg"
        >
            {message}
        </div>
    );
}
