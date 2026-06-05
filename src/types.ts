export interface FOTAEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  endDate?: string; // YYYY-MM-DD
  endTime?: string; // HH:MM
  location: string;
  imageUrl?: string;
  galleryImages?: string[];
  maxCapacity?: number;
  tags?: string[];
}

export interface RSVP {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone?: string;
  status: 'Attending' | 'Maybe' | 'Declined';
  comment?: string;
  createdAt: string;
}

export interface JoiningMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  interests: string[]; // e.g. ["Bible Study", "Worship Team", "Youth Ministry", "Outreach"]
  notes?: string;
  createdAt: string;
  status: 'Pending' | 'Contacted' | 'Welcome Pack Sent';
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  status: 'Unread' | 'Read' | 'Resolved';
}
