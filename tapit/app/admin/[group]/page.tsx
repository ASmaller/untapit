'use server'
import fs from 'fs/promises';

export default async function Page(props: {
    params: Promise<{ group: string }>;
}) {
    const params = await props.params;

    const { group } = params;

    const file = await fs.readFile(process.cwd() + `/data/${group}.json`, 'utf8');
    const data = await JSON.parse(file);

    return (
        <div>
            <h1>Group: {group}</h1>
            <h4>Categories:</h4>
            {data.categories.map((category: any, index: number) => (
                <div key={index}>
                    <h2>{category.name}</h2>
                </div>
            ))}
            <h4>Beers:</h4>
            {data.beers.map((beer: any, index: number) => (
                <div key={index}>
                    <h2>{beer}</h2>
                </div>
            ))}
        </div>
    )
}