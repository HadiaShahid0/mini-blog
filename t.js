// Listen for real-time notifications
useEffect(() => {
  const socket = io("http://localhost:4001", {
    withCredentials: true,
  });

  socket.on("connect", () => {
    console.log("Notifications page connected to server");
  });

  socket.on("new-notification", (notification) => {
    console.log("New notification received:", notification);

    // Add new notification at the top
    setNotifications((previous) => [
      notification,
      ...previous,
    ]);

    // Increase unread count
    setUnreadCount((previous) => previous + 1);
  });

  socket.on("connect_error", (error) => {
    console.error("Notifications socket error:", error.message);
  });

  return () => {
    socket.disconnect();
  };
}, []);