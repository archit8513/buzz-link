export const formateTimeLocal = (date: Date) => {
  return date.toLocaleString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false, // Use 24-hour format
  })
}

export const formateDateLocal = (date: Date) => {
  return date
    .toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
    .replace(/\//g, "-")
}

const formateDateTimeLocal = (date: Date) => {
  return date
    .toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour12: false,
      minute: "2-digit",
      hour: "2-digit",
    })
    .replace(/\//g, "-")
}
console.log(formateDateTimeLocal)
