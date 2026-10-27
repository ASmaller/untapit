'use server'

import beerData from "@/data/prit.json";
import FrontPage from "@/components/FrontPage";

const categories = beerData.categories;

const reviewDateThreshold = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000);
export default async function Home(props: {
  params: Promise<{ group: string }>;
}) {
  const params = await props.params;

  return (
    <FrontPage group={params.group} />
  );
}
