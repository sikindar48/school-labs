import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a unique ID for a student
 */
export function generateStudentId(): string {
  return `STU_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
}

/**
 * Generate a unique ID for a teacher
 */
export function generateTeacherId(): string {
  return `TEA_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
}

/**
 * Generate a unique ID for an experiment
 */
export function generateExperimentId(): string {
  return `EXP_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
}

/**
 * Generate a unique ID for an assignment
 */
export function generateAssignmentId(): string {
  return `ASG_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
}

/**
 * Generate a unique ID for a result
 */
export function generateResultId(): string {
  return `RES_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
}

/**
 * Generate a unique ID for a question
 */
export function generateQuestionId(): string {
  return `QES_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
}
