import type { UIPerformanceSummary } from "../types/ui.types";

export class PerformanceMapper {
  static toUIPerformanceSummary(data: {
    averageScore: number;
    highestScore: number;
    lowestScore: number;
    passPercentage: number;
    completionRate: number;
    totalSubmissions: number;
  }): UIPerformanceSummary {
    return {
      averageScore: Number(data.averageScore.toFixed(1)),
      highestScore: Number(data.highestScore.toFixed(1)),
      lowestScore: Number(data.lowestScore.toFixed(1)),
      passPercentage: Number(data.passPercentage.toFixed(1)),
      completionRate: Number(data.completionRate.toFixed(1)),
      totalSubmissions: data.totalSubmissions
    };
  }
}
