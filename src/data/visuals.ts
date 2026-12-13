// Which icon stands for each topic and problem (spec: "Icons"). Every slug in
// src/data/taxonomy.ts needs one: tests/unit/icons.test.ts fails, naming the
// slug, when a new topic or problem is added without an icon here.

import type { IconName } from './icons.ts';
import type { ProblemSlug, TopicSlug } from './taxonomy.ts';

export const TOPIC_ICONS: Record<TopicSlug, IconName> = {
  'data-foundations': 'database',
  'ai-and-analytics': 'brain-circuit',
  // Two linked boxes: the physical asset and its digital copy.
  'digital-twins': 'boxes-linked',
  'iot-and-connectivity': 'radio-tower',
  'cloud-and-infrastructure': 'cloud',
};

export const PROBLEM_ICONS: Record<ProblemSlug, IconName> = {
  'untrusted-data': 'circle-help',
  'unplanned-downtime': 'clock-alert',
  'no-visibility': 'eye-off',
  'quality-and-scrap': 'triangle-alert',
  'energy-and-cost': 'zap',
  'skills-and-adoption': 'users',
  'no-digital-strategy': 'map',
};
