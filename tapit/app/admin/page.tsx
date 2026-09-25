import { verifySession } from "@/lib/session";

export default async function adminPage() {
    const session = await verifySession()

    return (
        <div>
            {session.groups.map((group) => (
                <a key={group} href={`/admin/${group}`}>
                    {group}<br></br>
                </a>
            ))}
        </div>
    );
}