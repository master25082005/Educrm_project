import React from "react";
import MessagesClient from "./MessagesClient";
import { getTrainerConversationsList } from "./actions";

export default async function Page() {
  // Pre-load the first page of conversation lists in parallel on the server
  const res = await getTrainerConversationsList({
    page: 1,
    limit: 10
  });

  return (
    <MessagesClient
      initialConversations={res.conversations}
      initialTotal={res.totalCount}
    />
  );
}
