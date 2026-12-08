'use server'

import FrontPage from "@/components/FrontPage";
import { connection } from "next/server";
import { getReviewDateThreshold } from "@/services/groupSettingsService";


export default async function GroupPage(props: {
  params: Promise<{ group: string }>;
}) {
  const params = await props.params;
  await connection();
  const reviewDateThreshold = await getReviewDateThreshold(params.group);

  return (
    <FrontPage group={params.group} reviewDateThreshold={reviewDateThreshold} />
  );
}
