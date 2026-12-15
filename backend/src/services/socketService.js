let ioInstance = null;

export const initSocket = (io) => {
  ioInstance = io;
};

export const emitTaskEvent = (userId, eventName, payload) => {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId.toString()}`).emit(eventName, payload);
};
