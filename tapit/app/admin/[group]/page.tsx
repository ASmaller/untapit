'use server'
import fs from 'fs/promises';

export default async function Page(props: {
    params: Promise<{ group: string }>;
}) {
    const params = await props.params;


    const { group } = params;

    const file = await fs.readFile(process.cwd() + `/data/${group}.json`, 'utf8');
    let data = await JSON.parse(file);

    await fs.writeFile(process.cwd() + `/data/${group}.json`, JSON.stringify(data, null, 2));

    return (
        <div>
            <textarea className="h-800 w-full p-4">
                {JSON.stringify(data, null, 2)}
            </textarea>
        </div>

    )
}