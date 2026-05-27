export type InterestStatus = "pending" | "accepted" | "rejected";

export function getStatusLabel(status: InterestStatus): string {
  switch (status) {
    case "pending":
      return "Under review";
    case "accepted":
      return "Accepted";
    case "rejected":
      return "Not successful";
  }
}

export function getStatusMessage(status: InterestStatus): string {
  switch (status) {
    case "pending":
      return "Your application is with our admissions team. You will see an update here once a decision is made.";
    case "accepted":
      return "Congratulations — your interest has been accepted. Check your email for enrolment details and prepare any documents requested by the programme team.";
    case "rejected":
      return "We are unable to offer a place on this programme at this time. You can explore other programmes in the catalogue or contact admissions if you have questions.";
  }
}

export function getStatusNextStep(status: InterestStatus): string {
  switch (status) {
    case "pending":
      return "No action needed right now. You can withdraw your application below if your plans change.";
    case "accepted":
      return "Visit the programme page for module details and watch for follow-up emails from the university.";
    case "rejected":
      return "Browse other programmes that match your goals and submit a new interest when you are ready.";
  }
}

export function getAdminStatusNotice(
  status: InterestStatus,
  studentName: string,
  programmeTitle: string,
): string {
  switch (status) {
    case "accepted":
      return `Accepted ${studentName}'s interest in "${programmeTitle}". The student will see acceptance guidance on My Interests.`;
    case "rejected":
      return `Declined ${studentName}'s interest in "${programmeTitle}". The student will see feedback on My Interests.`;
    case "pending":
      return `Moved ${studentName}'s interest in "${programmeTitle}" back to under review.`;
  }
}
