export const STATUSES = ["New", "Follow-up", "Interested", "Converted"];

export const SOURCES = ["Website", "Referral", "Social media", "Cold call", "Walk-in", "Event", "Other"];

// Bootstrap colour used for each status in charts and badges
export const STATUS_COLOR = {
  New: "primary",
  "Follow-up": "warning",
  Interested: "info",
  Converted: "success",
};

export const statusClass = (status) => "status-" + status.toLowerCase().replace(/\s+/g, "-");
