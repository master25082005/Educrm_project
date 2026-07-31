import React from "react";
import CreateMessageClient from "./CreateMessageClient";
import { getTrainerMessageOptions } from "../actions";

export default async function Page() {
  const options = await getTrainerMessageOptions();

  return (
    <CreateMessageClient options={options} />
  );
}
