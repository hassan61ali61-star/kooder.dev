/* FILE STATUS: NEW
 * Path: frontend/src/api/waitlist.ts
 * Action: CREATE
 * Purpose: API service for waitlist operations
 */
import { openHands } from './open-hands-axios';

export interface WaitlistData {
  email: string;
  source?: string;
  metadata?: Record<string, any>;
}

export interface WaitlistResponse {
  message: string;
  already_exists: boolean;
  data?: Record<string, any>;
}

export interface WaitlistCountResponse {
  count: number;
}

class WaitlistService {
  /**
   * Submit email to waitlist
   */
  static async submitToWaitlist(
    email: string,
    useCase?: string,
    referralSource?: string,
    projectType?: string,
  ): Promise<WaitlistResponse> {
    const metadata: Record<string, any> = {};
    
    if (useCase) {
      metadata.use_case = useCase;
    }
    if (referralSource) {
      metadata.referral_source = referralSource;
    }
    if (projectType) {
      metadata.project_type = projectType;
    }

    const payload: WaitlistData = {
      email,
      source: 'website',
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
    };

    const { data } = await openHands.post<WaitlistResponse>(
      '/api/waitlist',
      payload,
    );
    return data;
  }

  /**
   * Get waitlist count
   */
  static async getWaitlistCount(): Promise<number> {
    const { data } = await openHands.get<WaitlistCountResponse>(
      '/api/waitlist/count',
    );
    return data.count;
  }
}

export default WaitlistService;