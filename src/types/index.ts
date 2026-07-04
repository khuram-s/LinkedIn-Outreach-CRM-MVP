import {
  prospectPriorities,
  prospectStatuses,
  taskTypes,
  taskStatuses,
  timelineChannels,
  timelineEntryTypes,
  timelineOrigins,
} from "@/lib/constants";

export type ProspectStatus = (typeof prospectStatuses)[number];
export type ProspectPriority = (typeof prospectPriorities)[number];
export type TimelineEntryType = (typeof timelineEntryTypes)[number];
export type TimelineChannel = (typeof timelineChannels)[number];
export type TimelineOrigin = (typeof timelineOrigins)[number];
export type TaskStatus = (typeof taskStatuses)[number];
export type TaskType = (typeof taskTypes)[number];

export type Profile = {
  id: string;
  full_name: string | null;
  created_at: string;
};

export type LinkedInAccount = {
  id: string;
  user_id: string;
  name: string;
  profile_url: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

export type Prospect = {
  id: string;
  user_id: string;
  linkedin_account_id: string | null;
  first_name: string;
  last_name: string;
  linkedin_url: string;
  company: string | null;
  title: string | null;
  status: ProspectStatus;
  source: string | null;
  tags: string[];
  notes: string | null;
  last_message_date: string | null;
  next_follow_up_date: string | null;
  priority: ProspectPriority | null;
  warmth_score: number | null;
  created_at: string;
  updated_at: string;
  linkedin_accounts?: Pick<LinkedInAccount, "id" | "name"> | null;
};

export type TimelineEntry = {
  id: string;
  user_id: string;
  prospect_id: string;
  type: TimelineEntryType;
  channel: TimelineChannel;
  origin?: TimelineOrigin | null;
  content: string | null;
  event_date: string;
  created_at: string;
};

export type Task = {
  id: string;
  user_id: string;
  prospect_id: string | null;
  title: string;
  task_type: TaskType;
  due_date: string;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
};

export type ProspectWithTimeline = {
  prospect: Prospect;
  timeline: TimelineEntry[];
  tasks: Task[];
};

export type DashboardStats = {
  dueToday: number;
  overdue: number;
  warmProspects: number;
  recentReplies: number;
  activeProspects: number;
  meetingsBooked: number;
  notInterested: number;
  doToday: Prospect[];
  recentActivity: Array<
    TimelineEntry & {
      prospect: Pick<Prospect, "id" | "first_name" | "last_name" | "company">;
    }
  >;
};

export type AnalyticsStats = {
  prospectsAddedThisWeek: number;
  followUpsCompleted: number;
  repliesReceived: number;
  meetingsBooked: number;
  warmLeads: number;
  connectionToReplyRate: number;
  replyToMeetingRate: number;
};
