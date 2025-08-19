import { Queue, QueueStatus, QueueStatistics } from '../types/queue';

export class QueueManager {
  private queues: Queue[] = [];
  private completedQueues: Queue[] = [];
  private queueCounter: number = 1;
  private broadcastChannel: BroadcastChannel;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.broadcastChannel = new BroadcastChannel('workshop-queue-updates');
    this.setupStorageListener();
    this.loadFromStorage();
  }

  private setupStorageListener(): void {
    // Listen for storage changes from other tabs/windows
    window.addEventListener('storage', (e) => {
      if (e.key === 'workshop-queues' && e.newValue) {
        this.loadFromStorage();
        this.notifyListeners();
      }
    });

    // Listen for broadcast messages from other tabs
    this.broadcastChannel.addEventListener('message', (event) => {
      if (event.data.type === 'queue-updated') {
        this.loadFromStorage();
        this.notifyListeners();
      }
    });
  }

  private broadcastUpdate(): void {
    // Broadcast to other tabs
    this.broadcastChannel.postMessage({
      type: 'queue-updated',
      timestamp: Date.now()
    });
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener());
  }

  public addUpdateListener(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private saveToStorage(): void {
    localStorage.setItem('workshop-queues', JSON.stringify({
      queues: this.queues,
      completedQueues: this.completedQueues,
      queueCounter: this.queueCounter
    }));
    this.broadcastUpdate();
  }

  private loadFromStorage(): void {
    const stored = localStorage.getItem('workshop-queues');
    if (stored) {
      try {
        const data = JSON.parse(stored);
        this.queues = data.queues?.map((q: any) => ({
          ...q,
          createdAt: new Date(q.createdAt),
          completedAt: q.completedAt ? new Date(q.completedAt) : undefined,
          timestamps: q.timestamps?.map((t: string | null) => t ? new Date(t) : null) || []
        })) || [];
        this.completedQueues = data.completedQueues?.map((q: any) => ({
          ...q,
          createdAt: new Date(q.createdAt),
          completedAt: q.completedAt ? new Date(q.completedAt) : undefined,
          timestamps: q.timestamps?.map((t: string | null) => t ? new Date(t) : null) || []
        })) || [];
        this.queueCounter = data.queueCounter || 1;
      } catch (error) {
        console.error('Error loading queue data:', error);
      }
    }
  }

  addQueue(licensePlate: string): Queue {
    const now = new Date();
    const queue: Queue = {
      id: `queue-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      queueNumber: this.queueCounter++,
      licensePlate,
      status: 'receiving',
      timestamps: [now, null, null, null],
      createdAt: now
    };

    this.queues.push(queue);
    this.saveToStorage();
    return queue;
  }

  moveQueue(queueId: string, direction: 'next' | 'prev'): boolean {
    const queue = this.queues.find(q => q.id === queueId);
    if (!queue) return false;

    const statusOrder: QueueStatus[] = ['receiving', 'diagnosis', 'work', 'finishing'];
    const currentIndex = statusOrder.indexOf(queue.status);

    let newIndex: number;
    if (direction === 'next' && currentIndex < statusOrder.length - 1) {
      newIndex = currentIndex + 1;
    } else if (direction === 'prev' && currentIndex > 0) {
      newIndex = currentIndex - 1;
    } else {
      return false;
    }

    queue.status = statusOrder[newIndex];
    queue.timestamps[newIndex] = new Date();

    this.saveToStorage();
    return true;
  }

  completeQueue(queueId: string): boolean {
    const queueIndex = this.queues.findIndex(q => q.id === queueId);
    if (queueIndex === -1) return false;

    const queue = this.queues[queueIndex];
    queue.completedAt = new Date();
    
    this.completedQueues.push(queue);
    this.queues.splice(queueIndex, 1);
    
    this.saveToStorage();
    return true;
  }

  removeQueue(queueId: string): boolean {
    const queueIndex = this.queues.findIndex(q => q.id === queueId);
    if (queueIndex === -1) return false;

    this.queues.splice(queueIndex, 1);
    this.saveToStorage();
    return true;
  }

  getAllQueues(): Queue[] {
    return [...this.queues];
  }

  getQueuesByStatus(status: QueueStatus): Queue[] {
    return this.queues.filter(q => q.status === status);
  }

  getStatistics(): QueueStatistics {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedToday = this.completedQueues.filter(q => 
      q.completedAt && new Date(q.completedAt) >= today
    );

    // Calculate average processing time
    let totalTime = 0;
    let processedQueues = 0;

    completedToday.forEach(queue => {
      if (queue.completedAt) {
        const processingTime = queue.completedAt.getTime() - queue.createdAt.getTime();
        totalTime += processingTime;
        processedQueues++;
      }
    });

    const averageTimeMs = processedQueues > 0 ? totalTime / processedQueues : 0;
    const averageTimeMinutes = Math.round(averageTimeMs / (1000 * 60));
    const averageTime = averageTimeMinutes > 60 
      ? `${Math.floor(averageTimeMinutes / 60)}j ${averageTimeMinutes % 60}m`
      : `${averageTimeMinutes}m`;

    return {
      total: this.queues.length,
      active: this.queues.length,
      completed: completedToday.length,
      averageTime
    };
  }

  initializeSampleData(): void {
    // Add sample queues for demonstration
    const samplePlates = ['B 1234 ABC', 'D 5678 XYZ', 'F 9012 DEF', 'B 3456 GHI'];
    const statuses: QueueStatus[] = ['receiving', 'diagnosis', 'work', 'finishing'];

    samplePlates.forEach((plate, index) => {
      const queue = this.addQueue(plate);
      
      // Move to different stages for demonstration
      if (index > 0) {
        const targetStatus = statuses[index % statuses.length];
        const statusOrder: QueueStatus[] = ['receiving', 'diagnosis', 'work', 'finishing'];
        const targetIndex = statusOrder.indexOf(targetStatus);
        
        for (let i = 1; i <= targetIndex; i++) {
          queue.status = statusOrder[i];
          queue.timestamps[i] = new Date(Date.now() - (targetIndex - i) * 30 * 60 * 1000);
        }
      }
    });

    this.saveToStorage();
  }

  clearAllData(): void {
    this.queues = [];
    this.completedQueues = [];
    this.queueCounter = 1;
    this.saveToStorage();
  }

  exportToCSV(): string {
    const allQueues = [...this.queues, ...this.completedQueues];
    
    if (allQueues.length === 0) {
      return 'Nomor Polisi,Status,Waktu Penerimaan,Waktu Pemeriksaan,Waktu Pengerjaan,Waktu Penyelesaian,Waktu Selesai\n';
    }

    const headers = [
      'Nomor Polisi',
      'Status',
      'Waktu Penerimaan',
      'Waktu Pemeriksaan', 
      'Waktu Pengerjaan',
      'Waktu Penyelesaian',
      'Waktu Selesai'
    ];

    const csvContent = [headers.join(',')];

    allQueues.forEach(queue => {
      const row = [
        `"${queue.licensePlate}"`,
        queue.completedAt ? 'Selesai' : this.getStatusDisplayName(queue.status),
        queue.timestamps[0] ? `"${new Date(queue.timestamps[0]).toLocaleString('id-ID')}"` : '',
        queue.timestamps[1] ? `"${new Date(queue.timestamps[1]).toLocaleString('id-ID')}"` : '',
        queue.timestamps[2] ? `"${new Date(queue.timestamps[2]).toLocaleString('id-ID')}"` : '',
        queue.timestamps[3] ? `"${new Date(queue.timestamps[3]).toLocaleString('id-ID')}"` : '',
        queue.completedAt ? `"${new Date(queue.completedAt).toLocaleString('id-ID')}"` : ''
      ];
      csvContent.push(row.join(','));
    });

    return csvContent.join('\n');
  }

  private getStatusDisplayName(status: QueueStatus): string {
    const names = {
      receiving: 'Penerimaan',
      diagnosis: 'Pemeriksaan', 
      work: 'Pengerjaan',
      finishing: 'Penyelesaian'
    };
    return names[status];
  }

  importFromCSV(csvContent: string): { success: boolean; message: string; imported: number } {
    try {
      const lines = csvContent.trim().split('\n');
      
      if (lines.length < 2) {
        return { success: false, message: 'File CSV kosong atau tidak valid', imported: 0 };
      }

      // Skip header row
      const dataLines = lines.slice(1);
      let importedCount = 0;
      let errors: string[] = [];

      dataLines.forEach((line, index) => {
        if (!line.trim()) return;

        try {
          // Parse CSV line (handle quoted values)
          const values = this.parseCSVLine(line);
          
          if (values.length < 2) {
            errors.push(`Baris ${index + 2}: Data tidak lengkap`);
            return;
          }

          const licensePlate = values[0].replace(/"/g, '').trim();
          const status = values[1].replace(/"/g, '').trim();

          if (!licensePlate) {
            errors.push(`Baris ${index + 2}: Nomor polisi kosong`);
            return;
          }

          // Check if already exists
          const existing = [...this.queues, ...this.completedQueues].find(q => q.licensePlate === licensePlate);
          if (existing) {
            errors.push(`Baris ${index + 2}: Nomor polisi ${licensePlate} sudah ada`);
            return;
          }

          // Create new queue
          const now = new Date();
          const queue: Queue = {
            id: `queue-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            queueNumber: this.queueCounter++,
            licensePlate,
            status: 'receiving',
            timestamps: [now, null, null, null],
            createdAt: now
          };

          // Parse timestamps if available
          for (let i = 2; i < Math.min(values.length, 6); i++) {
            const timeStr = values[i].replace(/"/g, '').trim();
            if (timeStr) {
              try {
                const timestamp = new Date(timeStr);
                if (!isNaN(timestamp.getTime())) {
                  queue.timestamps[i - 2] = timestamp;
                }
              } catch (e) {
                // Ignore invalid timestamps
              }
            }
          }

          // Determine current status based on timestamps
          if (queue.timestamps[3]) {
            queue.status = 'finishing';
          } else if (queue.timestamps[2]) {
            queue.status = 'work';
          } else if (queue.timestamps[1]) {
            queue.status = 'diagnosis';
          }

          // Check if completed
          if (status === 'Selesai' && values.length > 6 && values[6].replace(/"/g, '').trim()) {
            try {
              const completedAt = new Date(values[6].replace(/"/g, '').trim());
              if (!isNaN(completedAt.getTime())) {
                queue.completedAt = completedAt;
                this.completedQueues.push(queue);
              } else {
                this.queues.push(queue);
              }
            } catch (e) {
              this.queues.push(queue);
            }
          } else {
            this.queues.push(queue);
          }

          importedCount++;
        } catch (e) {
          errors.push(`Baris ${index + 2}: Error parsing data`);
        }
      });

      this.saveToStorage();

      if (errors.length > 0 && importedCount === 0) {
        return { 
          success: false, 
          message: `Import gagal:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n...' : ''}`, 
          imported: 0 
        };
      } else if (errors.length > 0) {
        return { 
          success: true, 
          message: `Import berhasil: ${importedCount} data. Ada ${errors.length} error:\n${errors.slice(0, 3).join('\n')}${errors.length > 3 ? '\n...' : ''}`, 
          imported: importedCount 
        };
      } else {
        return { 
          success: true, 
          message: `Import berhasil: ${importedCount} data antrian`, 
          imported: importedCount 
        };
      }
    } catch (error) {
      return { success: false, message: 'Error membaca file CSV', imported: 0 };
    }
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
        current += char;
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result;
  }
}