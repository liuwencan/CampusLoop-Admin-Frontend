export type ReviewKind = 'campus' | 'real'
export type ReviewDecision = 'approve' | 'reject'

export type PendingApplication = {
  applicationId: number
  userId: number
} & (
  | { kind: 'campus'; studentNumber: string; name: string; school: string; campus: string }
  | { kind: 'real'; maskedIdNumber: string }
)
