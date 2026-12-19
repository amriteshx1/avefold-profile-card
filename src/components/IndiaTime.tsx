import { useEffect, useState } from 'react';

const timeFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
});

export function IndiaTime() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <time className="profile-time" dateTime={now.toISOString()}>
      <span className="clock-icon" aria-hidden="true" />
      {timeFormat.format(now)} IST
    </time>
  );
}
