export const validStatuses = ["pendiente", "confirmada", "cancelada"];

export const validTimes = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00"
];

export const isValidStatus = (status: string): boolean => {
  return validStatuses.includes(status);
};

export const isFutureOrTodayDate = (date: string): boolean => {
  const today = new Date();
  const todayOnly = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const selected = new Date(`${date}T00:00:00`);
  return selected >= todayOnly;
};

export const isValidTime = (time: string): boolean => {
  return validTimes.includes(time);
};