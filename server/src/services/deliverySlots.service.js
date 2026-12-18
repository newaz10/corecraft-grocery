import { BUSINESS_RULES } from "../constants/businessRules.js";

const DHAKA_OFFSET = "+06:00";

function pad(value) {
  return String(value).padStart(2, "0");
}

function getDhakaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_RULES.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = {};

  for (const part of parts) {
    values[part.type] = part.value;
  }

  return {
    dateString: `${values.year}-${values.month}-${values.day}`,
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

function addDays(dateString, days) {
  const [year, month, day] = dateString.split("-").map(Number);

  const utcNoon = new Date(Date.UTC(year, month - 1, day + days, 12));

  return `${utcNoon.getUTCFullYear()}-${pad(utcNoon.getUTCMonth() + 1)}-${pad(
    utcNoon.getUTCDate(),
  )}`;
}

function formatTime(hour) {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;

  return `${displayHour}:00 ${period}`;
}

function getRemainingCapacity(dateString, hour) {
  const day = Number(dateString.slice(8, 10));

  // Deterministic mock logic to simulate some slots becoming full.
  if ((day + hour) % 4 === 0) {
    return 0;
  }

  return 3 + ((day * 3 + hour * 5) % 7);
}

function generateSlotsForDate(dateString, startHour, lastStartHour) {
  const slots = [];

  for (let hour = startHour; hour <= lastStartHour; hour += 1) {
    const capacity = 10;
    const remaining = getRemainingCapacity(dateString, hour);

    slots.push({
      id: `${dateString}_${pad(hour)}`,
      date: dateString,
      startTime: formatTime(hour),
      endTime: formatTime(hour + 1),
      startISO: `${dateString}T${pad(hour)}:00:00${DHAKA_OFFSET}`,
      endISO: `${dateString}T${pad(hour + 1)}:00:00${DHAKA_OFFSET}`,
      capacity,
      remaining,
      isFull: remaining === 0,
    });
  }

  return slots;
}

export function getDeliverySlots(now = new Date()) {
  const { dateString: todayString, hour, minute } = getDhakaDateParts(now);

  const currentMinutes = hour * 60 + minute;
  const earliestAllowedMinutes =
    currentMinutes + BUSINESS_RULES.bufferHours * 60;

  const roundedEarliestMinutes = Math.ceil(earliestAllowedMinutes / 60) * 60;

  const firstAllowedSlotMinutes = Math.max(
    BUSINESS_RULES.deliveryStartHour * 60,
    roundedEarliestMinutes,
  );

  const lastStartHour = BUSINESS_RULES.deliveryEndHour - 1;
  const firstSlotHour = Math.ceil(firstAllowedSlotMinutes / 60);

  const todaySlots =
    firstSlotHour <= lastStartHour
      ? generateSlotsForDate(todayString, firstSlotHour, lastStartHour)
      : [];

  const tomorrowString = addDays(todayString, 1);

  const tomorrowSlots = generateSlotsForDate(
    tomorrowString,
    BUSINESS_RULES.deliveryStartHour,
    lastStartHour,
  );

  return {
    timezone: BUSINESS_RULES.timezone,
    generatedAt: now.toISOString(),
    rules: {
      minOrderAmount: BUSINESS_RULES.minOrderAmount,
      freeDeliveryAbove: BUSINESS_RULES.freeDeliveryAbove,
      bufferHours: BUSINESS_RULES.bufferHours,
      deliveryStartHour: BUSINESS_RULES.deliveryStartHour,
      deliveryEndHour: BUSINESS_RULES.deliveryEndHour,
      slotDurationMinutes: BUSINESS_RULES.slotDurationMinutes,
    },
    days: [
      {
        date: todayString,
        label: "Today",
        slots: todaySlots,
      },
      {
        date: tomorrowString,
        label: "Tomorrow",
        slots: tomorrowSlots,
      },
    ],
  };
}
