export type ProjectStatus = "Planning" | "Active" | "On hold" | "Complete";

export type ProjectRecord = {
  ItemId: string;
  CreatedBy?: string;
  CreatedDate?: string;
  name: string;
  clientId: string;
  clientName?: string;
  status: ProjectStatus;
  startDate?: string;
  dueDate?: string;
  leadId?: string;
  leadName?: string;
  description?: string;
};
