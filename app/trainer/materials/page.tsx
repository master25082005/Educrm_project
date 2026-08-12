import React, { Suspense } from "react";
import MaterialsClient from "./MaterialsClient";
import { getTrainerMaterials, getTrainerMaterialsFilters } from "./actions";

export default async function Page() {
  // Pre-load initial materials registry list (Page 1, Limit 8)
  const listResult = await getTrainerMaterials({ page: 1, limit: 8 });

  // Pre-load class selections and type tab headers options
  const filterResult = await getTrainerMaterialsFilters();

  return (
    <Suspense>
      <MaterialsClient
        initialMaterials={listResult.materials}
        initialCount={listResult.totalCount}
        classes={filterResult.classes}
        types={filterResult.types}
      />
    </Suspense>
  );
}
