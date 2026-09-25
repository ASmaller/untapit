import { verifySession } from "@/lib/session";

export default async function adminLayout({ children }: { children: React.ReactNode }) {
    const session = await Promise.all([
        verifySession(),
    ]);

    return children;
}