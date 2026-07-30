import { Shop } from '../types';

export function parseHours(hoursStr?: string): { startHour: number; startMin: number; endHour: number; endMin: number } | null {
  if (!hoursStr) return null;
  try {
    const parts = hoursStr.split('-');
    if (parts.length !== 2) return null;

    const parsePart = (str: string) => {
      const clean = str.trim().toUpperCase();
      const isPM = clean.includes('PM');
      const isAM = clean.includes('AM');
      const timeOnly = clean.replace(/AM|PM/g, '').trim();
      const [h, m] = timeOnly.split(':').map((v) => parseInt(v, 10) || 0);

      let hour = h;
      if (isPM && hour < 12) hour += 12;
      if (isAM && hour === 12) hour = 0;
      return { hour, min: m };
    };

    const start = parsePart(parts[0]);
    const end = parsePart(parts[1]);

    return {
      startHour: start.hour,
      startMin: start.min,
      endHour: end.hour,
      endMin: end.min,
    };
  } catch {
    return null;
  }
}

export function isShopCurrentlyOpen(shop: Shop, userLocation?: { latitude: number; longitude: number }): { isOpen: boolean; statusText: string; timeRangeText: string; reason?: string } {
  // Manual override takes highest priority
  if (shop.manualOverrideStatus === 'closed') {
    return {
      isOpen: false,
      statusText: 'CLOSED NOW (Manually Closed)',
      timeRangeText: shop.openingHours || '09:00 AM - 09:00 PM',
      reason: 'Shopkeeper set status to Closed'
    };
  }

  if (shop.manualOverrideStatus === 'open') {
    return {
      isOpen: true,
      statusText: 'OPEN NOW (Manual Override)',
      timeRangeText: shop.openingHours || '09:00 AM - 09:00 PM'
    };
  }

  // Holiday Mode Check
  if (shop.isHolidayMode) {
    return {
      isOpen: false,
      statusText: 'CLOSED (Holiday Mode)',
      timeRangeText: shop.openingHours || '09:00 AM - 09:00 PM',
      reason: shop.holidayNote || 'Shop on holiday break'
    };
  }

  // Owner Away Check
  if (shop.ownerAway) {
    return {
      isOpen: false,
      statusText: 'CLOSED (Owner Away)',
      timeRangeText: shop.openingHours || '09:00 AM - 09:00 PM',
      reason: 'Owner temporarily away from store location'
    };
  }

  // Days off check
  const now = new Date();
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDayName = daysOfWeek[now.getDay()];
  if (shop.closedDays && shop.closedDays.includes(currentDayName)) {
    return {
      isOpen: false,
      statusText: `CLOSED (${currentDayName} Off)`,
      timeRangeText: shop.openingHours || '09:00 AM - 09:00 PM',
      reason: `Shop is closed on ${currentDayName}s`
    };
  }

  // Legacy fallback if isOpen was set explicitly
  if (shop.isOpen === false) {
    return {
      isOpen: false,
      statusText: 'CLOSED NOW',
      timeRangeText: shop.openingHours || '09:00 AM - 09:00 PM'
    };
  }

  const hours = parseHours(shop.openingHours);
  if (!hours) {
    const open = shop.isOpen ?? true;
    return {
      isOpen: open,
      statusText: open ? 'OPEN NOW' : 'CLOSED NOW',
      timeRangeText: shop.openingHours || '09:00 AM - 09:00 PM'
    };
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = hours.startHour * 60 + hours.startMin;
  const endMinutes = hours.endHour * 60 + hours.endMin;

  const isOpenByTime = currentMinutes >= startMinutes && currentMinutes <= endMinutes;

  return {
    isOpen: isOpenByTime,
    statusText: isOpenByTime
      ? `OPEN NOW (Closes ${formatTime12(hours.endHour, hours.endMin)})`
      : `CLOSED NOW (Opens ${formatTime12(hours.startHour, hours.startMin)})`,
    timeRangeText: shop.openingHours || '09:00 AM - 09:00 PM'
  };
}

function formatTime12(hour: number, min: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const mStr = min < 10 ? `0${min}` : `${min}`;
  return `${h12}:${mStr} ${period}`;
}

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

