import type { Skill } from './types';
import raw from '../data/skills.json';

/**
 * Saif's real skill levels (0-10). These weights are what the match score reads,
 * so a job scores the same way every time.
 */
export const SEED_SKILLS = raw as Skill[];
