import { Injectable, signal } from '@angular/core';
import { UserReport } from '../models/destination.model';

const STORAGE_KEY = 'tourism-user-reports';

@Injectable({ providedIn: 'root' })
export class UserReportService {
  private readonly reports = signal<UserReport[]>(this.load());

  getAll(): UserReport[] {
    return this.reports();
  }

  getByDestination(destinationId: string): UserReport[] {
    return this.reports().filter(report => report.destinationId === destinationId);
  }

  submit(report: Omit<UserReport, 'id' | 'createdAt' | 'status'>): UserReport {
    const saved: UserReport = {
      ...report,
      id: `report-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    this.reports.update(reports => {
      const next = [saved, ...reports];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    return saved;
  }

  private load(): UserReport[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as UserReport[];
    } catch {
      return [];
    }
  }
}
