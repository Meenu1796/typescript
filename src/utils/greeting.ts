// src/utils/greeting.ts

/**
 * Returns greeting based on current time:
 *   00:00 - 11:59 → Good Morning
 *   12:00 - 16:59 → Good Afternoon
 *   17:00 - 23:59 → Good Evening
 */
export const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour >= 0 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

export const getGreetingEmoji = (): string => {
  const hour = new Date().getHours();
  if (hour >= 0 && hour < 12) return '🌅';
  if (hour >= 12 && hour < 17) return '☀️';
  return '🌙';
};

export const getCurrentTime = (): string => {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const getCurrentDate = (): string => {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
