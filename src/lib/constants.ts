export const prospectStatuses = [
  "new",
  "connection_sent",
  "connected",
  "first_message_sent",
  "replied",
  "warm_lead",
  "meeting_booked",
  "not_interested",
  "closed",
] as const;

export const prospectPriorities = ["low", "medium", "high"] as const;

export const timelineEntryTypes = [
  "connection_request",
  "message_sent",
  "reply_received",
  "follow_up",
  "note",
  "meeting_booked",
] as const;

export const timelineChannels = ["linkedin", "email", "call", "other"] as const;
export const timelineOrigins = ["manual", "quick_action", "dashboard", "task", "system", "import"] as const;

export const taskStatuses = ["open", "done", "cancelled"] as const;
export const taskTypes = ["custom", "next_follow_up"] as const;

export const warmThreshold = 70;

export const statusLabels: Record<string, string> = {
  new: "New",
  connection_sent: "Connection Sent",
  connected: "Connected",
  first_message_sent: "First Message Sent",
  replied: "Replied",
  warm_lead: "Warm Lead",
  meeting_booked: "Meeting Booked",
  not_interested: "Not Interested",
  closed: "Closed",
};

export const priorityLabels: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const timelineTypeLabels: Record<string, string> = {
  connection_request: "Connection Request",
  message_sent: "Message Sent",
  reply_received: "Reply Received",
  follow_up: "Follow-up",
  note: "Note",
  meeting_booked: "Meeting Booked",
};
