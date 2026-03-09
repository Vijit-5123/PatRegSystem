export class EnumUtils {
  static getCKDStageDisplay(stage: number | null | undefined): string {
    if (stage === null || stage === undefined) return '';
    const stages: { [key: number]: string } = {
      1: 'Stage 1',
      2: 'Stage 2',
      3: 'Stage 3',
      4: 'Stage 4',
      5: 'Stage 5'
    };
    return stages[stage] || '';
  }

  static getDialysisTypeDisplay(type: number | null | undefined): string {
    if (type === null || type === undefined) return '';
    const types: { [key: number]: string } = {
      0: 'None',
      1: 'Hemodialysis',
      2: 'Peritoneal Dialysis'
    };
    return types[type] || '';
  }

  static getGenderDisplay(gender: number | null | undefined): string {
    if (gender === null || gender === undefined) return '';
    const genders: { [key: number]: string } = {
      0: 'Unknown',
      1: 'Male',
      2: 'Female',
      3: 'Other'
    };
    return genders[gender] || '';
  }

  static getAssessmentStatusDisplay(status: number | null | undefined): string {
    if (status === null || status === undefined) return '';
    const statuses: { [key: number]: string } = {
      1: 'Draft',
      2: 'Submitted',
      3: 'Reviewed'
    };
    return statuses[status] || '';
  }

  static getAssessmentStatusClass(status: number | null | undefined): string {
    if (status === null || status === undefined) return 'status-draft';
    const classes: { [key: number]: string } = {
      1: 'status-draft',
      2: 'status-submitted',
      3: 'status-reviewed'
    };
    return classes[status] || 'status-draft';
  }
}
