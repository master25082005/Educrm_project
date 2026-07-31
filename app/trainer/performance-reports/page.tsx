import { getPerformanceReportsData } from './actions';
import PerformanceReportsClient from './PerformanceReportsClient';

export default async function PerformanceReportsPage() {
  const response = await getPerformanceReportsData();

  return <PerformanceReportsClient response={response} />;
}
