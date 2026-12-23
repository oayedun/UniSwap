const pad = (value: number) => value.toString().padStart(2, '0');

export const getMeetupInputValues = (date: Date) => ({
  date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
  time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
});

export const getDefaultMeetupDate = () => {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  date.setHours(12, 0, 0, 0);
  return date;
};

export const parseMeetupDateTime = (dateValue: string, timeValue: string) => {
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue.trim());
  const timeParts = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeValue.trim());

  if (!dateParts || !timeParts) {
    return null;
  }

  const [, yearValue, monthValue, dayValue] = dateParts;
  const [, hourValue, minuteValue] = timeParts;
  const date = new Date(
    Number(yearValue),
    Number(monthValue) - 1,
    Number(dayValue),
    Number(hourValue),
    Number(minuteValue)
  );

  if (
    date.getFullYear() !== Number(yearValue) ||
    date.getMonth() !== Number(monthValue) - 1 ||
    date.getDate() !== Number(dayValue) ||
    date.getHours() !== Number(hourValue) ||
    date.getMinutes() !== Number(minuteValue) ||
    date.getTime() <= Date.now()
  ) {
    return null;
  }

  return date;
};
