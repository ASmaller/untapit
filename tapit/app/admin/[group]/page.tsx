'use server'
import { verifySession } from '@/lib/session';
import fs from 'fs/promises';
import { redirect } from 'next/dist/client/components/navigation';

export default async function Page(props: {
    params: Promise<{ group: string }>;
}) {
    const session = await verifySession()
    const params = await props.params;
    const { group } = params;

    if (session.groups.includes(group) === false) {
        redirect('/admin');
    }

    const file = await fs.readFile(process.cwd() + `/data/${group}.json`, 'utf8');
    let data = await JSON.parse(file);



    function submit() {
        fs.writeFile(process.cwd() + `/data/${group}.json`, JSON.stringify(data, null, 2));
    }

    return (
        <div>
            <textarea className="h-800 w-full p-4" defaultValue={JSON.stringify(data, null, 2)}>
            </textarea>
        </div>

    )
}