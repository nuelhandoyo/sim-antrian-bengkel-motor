import React, { useState, useEffect } from 'react';
import { Clock, MapPin, Wrench, CreditCard } from 'lucide-react';
import { QueueManager } from '../utils/queueManager';
import { QueueStatus } from '../types/queue';

interface GuestPanelProps {
  queueManager: QueueManager;
}

const GuestPanel: React.FC<GuestPanelProps> = ({ queueManager }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Listen for queue updates
    const unsubscribe = queueManager.addUpdateListener(() => {
      setLastUpdate(new Date());
    });

    return () => {
      clearInterval(timer);
      unsubscribe();
    };
  }, []);

  const queues = queueManager.getAllQueues();
  const queuesByStatus = {
    receiving: queues.filter(q => q.status === 'receiving'),
    diagnosis: queues.filter(q => q.status === 'diagnosis'),
    work: queues.filter(q => q.status === 'work'),
    finishing: queues.filter(q => q.status === 'finishing')
  };

  const stages = [
    {
      id: 'receiving' as QueueStatus,
      title: 'Penerimaan',
      subtitle: 'Registrasi & Cek Awal',
      icon: MapPin,
      color: 'blue',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-600'
    },
    {
      id: 'diagnosis' as QueueStatus,
      title: 'Pemeriksaan',
      subtitle: 'Diagnosa Kerusakan',
      icon: Clock,
      color: 'yellow',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-600'
    },
    {
      id: 'work' as QueueStatus,
      title: 'Pengerjaan',
      subtitle: 'Perbaikan Motor',
      icon: Wrench,
      color: 'orange',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200',
      textColor: 'text-orange-600'
    },
    {
      id: 'finishing' as QueueStatus,
      title: 'Penyelesaian & Pembayaran',
      subtitle: 'Quality Check & Bayar',
      icon: CreditCard,
      color: 'green',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-600'
    }
  ];

  const getElapsedTime = (timestamp: Date): string => {
    const now = currentTime.getTime();
    const then = new Date(timestamp).getTime();
    const diff = now - then;

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}j ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  const getStageTimestamp = (queue: any, status: QueueStatus): Date | null => {
    const statusIndex = ['receiving', 'diagnosis', 'work', 'finishing'].indexOf(status);
    return queue.timestamps[statusIndex] || null;
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Monitor Antrian Real-Time</h2>
            <p className="text-gray-600 mt-1">Status terkini semua antrian bengkel</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-gray-800">
              {currentTime.toLocaleTimeString('id-ID')}
            </p>
            <p className="text-sm text-gray-500">
              {currentTime.toLocaleDateString('id-ID', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Queue Stages Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
        {stages.map((stage) => {
          const stageQueues = queuesByStatus[stage.id];
          const Icon = stage.icon;

          return (
            <div
              key={stage.id}
              className={`${stage.bgColor} ${stage.borderColor} border-2 rounded-xl p-6 min-h-[400px]`}
            >
              {/* Stage Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-2 ${stage.textColor} bg-white rounded-lg`}>
                  <Icon size={24} />
                </div>
                <div>
                  <h3 className={`font-semibold ${stage.textColor} text-lg`}>
                    {stage.title}
                  </h3>
                  <p className="text-gray-600 text-sm">{stage.subtitle}</p>
                </div>
              </div>

              {/* Queue Count */}
              <div className="mb-4">
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${stage.textColor} bg-white shadow-sm`}>
                  {stageQueues.length} antrian
                </div>
              </div>

              {/* Queue Items */}
              <div className="space-y-3">
                {stageQueues.length === 0 ? (
                  <div className="text-center py-8">
                    <div className={`w-16 h-16 ${stage.textColor} bg-white rounded-full flex items-center justify-center mx-auto mb-3`}>
                      <Icon size={24} />
                    </div>
                    <p className="text-gray-500 text-sm">Tidak ada antrian</p>
                  </div>
                ) : (
                  stageQueues.map((queue, index) => {
                    const timestamp = getStageTimestamp(queue, stage.id);
                    
                    return (
                      <div
                        key={queue.id}
                        className="bg-white rounded-lg p-4 shadow-sm border hover:shadow-md transition-shadow"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2">
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold text-white bg-${stage.color}-500`}>
                              {index + 1}
                            </span>
                            <span className="text-sm text-gray-500">#{queue.queueNumber}</span>
                          </div>
                          {timestamp && (
                            <span className="text-xs text-gray-400">
                              {getElapsedTime(timestamp)}
                            </span>
                          )}
                        </div>
                        
                        <p className="font-semibold text-gray-800 text-lg mb-1">
                          {queue.licensePlate}
                        </p>
                        
                        {timestamp && (
                          <p className="text-xs text-gray-500">
                            Masuk: {new Date(timestamp).toLocaleTimeString('id-ID')}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Statistics */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Ringkasan Antrian</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stages.map((stage) => (
            <div key={stage.id} className="text-center">
              <div className={`w-12 h-12 ${stage.textColor} ${stage.bgColor} rounded-full flex items-center justify-center mx-auto mb-2`}>
                <stage.icon size={20} />
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {queuesByStatus[stage.id].length}
              </p>
              <p className="text-sm text-gray-600">{stage.title}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Auto Update Indicator */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-full text-sm border border-green-200">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>Update otomatis aktif</span>
          <span className="text-xs text-green-500">
            • Terakhir: {lastUpdate.toLocaleTimeString('id-ID')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default GuestPanel;