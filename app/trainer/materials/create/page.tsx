import React from "react";
import { getTrainerMaterialsFilters } from "../actions";
import CreateMaterialClient from "./CreateMaterialClient";

export default async function Page() {
  const { classes } = await getTrainerMaterialsFilters();

  return <CreateMaterialClient classes={classes} />;
}
