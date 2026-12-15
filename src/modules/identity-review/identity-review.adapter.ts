import type { CampusReviewDto, RealReviewDto } from '@/api/identity-review/identity-review.dto'
import type { PendingApplication } from './types/identity-review.types'

export function toCampusApplication(dto: CampusReviewDto): PendingApplication {
  return {
    kind: 'campus',
    applicationId: dto.id,
    userId: dto.userId,
    name: dto.realName,
    studentNumber: dto.studentNumber,
    school: dto.schoolName,
    campus: dto.campusName,
  }
}

export function toRealApplication(dto: RealReviewDto): PendingApplication {
  return {
    kind: 'real',
    applicationId: dto.id,
    userId: dto.userId,
    maskedIdNumber: dto.maskedIdNumber || '—',
  }
}
