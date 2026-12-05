window.TEAMDESK_CONFIG = {
  company: { name: "Juniper Workshop", accent: "#215744", timeZone: "America/Chicago" },
  employee: { name: "Alex Morgan", role: "Studio Coordinator", email: "alex@example.com" },
  people: [
    { name: "Sofia Bennett", role: "Studio Lead", team: "Operations", email: "sofia@example.com", tone: "sage" },
    { name: "Maya Okafor", role: "Project Designer", team: "Design", email: "maya@example.com", tone: "rose" },
    { name: "Theo Chen", role: "Client Coordinator", team: "Client Services", email: "theo@example.com", tone: "sand" },
    { name: "Sam Rivera", role: "Office Manager", team: "Operations", email: "sam@example.com", tone: "blue" },
    { name: "Priya Patel", role: "Product Designer", team: "Design", email: "priya@example.com", tone: "lavender" }
  ],
  tasks: [
    { id: "task-brief", title: "Review the spring project brief", team: "Design", due: "Today", done: false },
    { id: "task-notes", title: "Send client onboarding notes", team: "Client Services", due: "Today", done: false },
    { id: "task-kit", title: "Update the welcome checklist", team: "Operations", due: "This week", done: false },
    { id: "task-room", title: "Book the review room", team: "Operations", due: "Yesterday", done: true }
  ],
  events: [
    { id: "event-standup", offset: 0, time: "09:30", title: "Studio stand-up", location: "Meeting room A", team: "Operations" },
    { id: "event-review", offset: 0, time: "14:00", title: "Spring project review", location: "Meeting room B", team: "Design" },
    { id: "event-welcome", offset: 1, time: "11:00", title: "Client onboarding", location: "Meeting room A", team: "Client Services" },
    { id: "event-planning", offset: 3, time: "10:00", title: "Weekly planning", location: "Studio table", team: "Operations" }
  ],
  announcements: [
    { id: "notice-spring", tag: "Company update", title: "Spring planning is underway", summary: "Review the studio priorities and bring one idea to the team planning session.", body: "Our planning session will set the spring delivery milestones. Review your team’s current work and bring one specific change that would improve delivery or collaboration." },
    { id: "notice-guide", tag: "People & operations", title: "The new starter guide is here", summary: "Find first-week essentials, team contacts, and studio procedures in Resources.", body: "The starter guide covers first-day access, studio routines, the team directory and where to find help. Use the Resources tab to open it." }
  ],
  mail: [
    { id: "mail-brief", from: "Maya Okafor", email: "maya@example.com", subject: "Spring review · agenda and notes", preview: "I’ve updated the agenda with two decisions we need from the group.", time: "9:14 AM", unread: true, body: "Hi Alex, I’ve updated the agenda with two decisions we need from the group. Could you add the client feedback notes before the afternoon review? Thanks, Maya" },
    { id: "mail-onboarding", from: "Theo Chen", email: "theo@example.com", subject: "Onboarding checklist for tomorrow", preview: "Here’s the first-week checklist we discussed.", time: "8:50 AM", unread: true, body: "Hi Alex, here’s the first-week checklist we discussed. Would you confirm who is covering the studio introduction tomorrow? Thanks, Theo" },
    { id: "mail-office", from: "Sam Rivera", email: "sam@example.com", subject: "Meeting room availability", preview: "Room B is available throughout Thursday afternoon.", time: "Yesterday", unread: false, body: "Room B is available throughout Thursday afternoon. Please add your booking to the workspace calendar so the team can see it." }
  ],
  resources: [
    { id: "res-welcome", name: "New starter guide", category: "People", description: "Your first week, contacts and everyday studio routines.", body: "Start with a studio tour. Ask Operations for access to shared areas, review your first-week tasks, and use the People directory to find your team contacts." },
    { id: "res-rooms", name: "Meeting room guide", category: "Office", description: "Book rooms and find the right setup for your session.", body: "Use the Calendar to note the room and meeting time. Room A is best for small discussions. Room B has a large display for design reviews." },
    { id: "res-hours", name: "Working hours", category: "People", description: "Core hours, time off and flexible arrangements.", body: "Studio core hours are 10:00–15:00. Discuss time off in advance with your team lead so client coverage and scheduled reviews can be coordinated." }
  ]
};
