export const checkNotificationPermission = () => {
  if (Notification.permission === "default") requestNotificationPermission()
}

export const requestNotificationPermission = () => {
  Notification.requestPermission().then((permission) => {
    if (permission === "granted") {
      showNotification("Thank you!", "You have enabled notifications.")
    }
  })
}

export const showNotification = (title: string, body: string) => {
  const notification = new Notification(title, {
    body: body,
  })

  setTimeout(() => {
    notification.close()
  }, 3000)
}
