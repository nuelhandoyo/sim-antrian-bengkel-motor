export type QueueStatus = 'receiving' | 'diagnosis' | 'work' | 'finishing';

export interface Queue {
  id: string;
  queueNumber: number;
  licensePlate: string;
  status: QueueStatus;
  timestamps: (Date | null)[];
  createdAt: Date;
  completedAt?: Date;
}

export interface QueueStatistics {
  total: number;
  active: number;
  completed: number;
  averageTime: string;
}