'use server'

import FrontPage from "@/components/FrontPage";


export default async function GroupPage(props: {
  params: Promise<{ group: string }>;
}) {
  const params = await props.params;

  return (
    <FrontPage group={params.group} />
  );
}
