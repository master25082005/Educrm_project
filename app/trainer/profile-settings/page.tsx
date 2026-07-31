import React from 'react';
import { getProfileSettingsData } from './actions';
import ProfileSettingsClient from './ProfileSettingsClient';

export default async function ProfileSettingsPage() {
  const response = await getProfileSettingsData();

  return <ProfileSettingsClient response={response} />;
}
