// The member reviews and saves this draft in their own Google Calendar.
function googleCalendarURL(post) {
  const stamp = time => new Date(time).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const start = post.start
  const end = start + (post.minutes || 60) * 60000
  const details = [post.body, post.link, location.origin + '/events#' + post.id].filter(Boolean).join('\n\n')
  const query = new URLSearchParams({
    action: 'TEMPLATE', text: post.title, location: post.place,
    dates: stamp(start) + '/' + stamp(end), details, ctz: 'Asia/Kolkata'
  })
  return 'https://calendar.google.com/calendar/render?' + query
}
