import React from 'react';
import { getAccountSettingsData } from './actions';
import AccountSettingsClient from './AccountSettingsClient';

export const dynamic = 'force-dynamic';

/**
 * Server Component: Entry point for the trainer Account Settings page.
 * Loads overview details, preferences, and sessions data from the backend.
 */
export default async function AccountSettingsPage() {
  const response = await getAccountSettingsData();
  return <AccountSettingsClient response={response} />;
}
