import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { getTaskAnalytics } from '../services/taskService';
import { useSocket } from '../context/SocketContext';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [overdueCount, setOverdueCount] = useState(0);
  const { socket } = useSocket();

  const fetchPending = async () => {
    try {
      const data = await getTaskAnalytics();
      setPendingCount(
        (data.summary?.pendingTasks || 0) + (data.summary?.inProgressTasks || 0)
      );
      setOverdueCount(data.summary?.overdueTasks || 0);
    } catch {
      // Ignore badge count errors
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  useEffect(() => {
    if (!socket) return undefined;
    const refresh = () => fetchPending();
    socket.on('task:created', refresh);
    socket.on('task:updated', refresh);
    socket.on('task:deleted', refresh);
    socket.on('task:statusChanged', refresh);
    return () => {
      socket.off('task:created', refresh);
      socket.off('task:updated', refresh);
      socket.off('task:deleted', refresh);
      socket.off('task:statusChanged', refresh);
    };
  }, [socket]);

  return (
    <div className="min-h-screen flex bg-[#fafafa] dark:bg-[#141415] text-[#171717] dark:text-[#ededed]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        pendingCount={pendingCount}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} overdueCount={overdueCount} />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
