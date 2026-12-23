import type { SystemType } from 'models/base/config';

//*****************************************************************************************
// System Version Info
//*****************************************************************************************

/** System version display information. */
export type SystemVersionInfo = {
  /** System environment type (e.g., 'production', 'staging', 'development'). */
  type?: SystemType;
  /** System software version string. */
  version?: string;
};

export const DEFAULT_SYSTEM_VERSION_INFO: SystemVersionInfo = {
  type: 'production',
  version: ''
};
