'use server'

import FrontPage from "@/components/FrontPage";
import { connection } from "next/server";
import { getReviewDateThreshold } from "@/services/groupSettingsService";

export default async function HomePage() {
  await connection();
  const reviewDateThreshold = await getReviewDateThreshold("prit");
  return (
    <FrontPage group="prit" reviewDateThreshold={reviewDateThreshold} />
  )
}
