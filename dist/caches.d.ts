import { GitHub } from '@actions/github/lib/utils';
import { ActionCache } from './types';
type Octokit = InstanceType<typeof GitHub>;
export declare function listCaches(octokit: Octokit, owner: string, repo: string, key: string, ref?: string): Promise<ActionCache[]>;
export declare function deleteCache(octokit: Octokit, owner: string, repo: string, cacheId: number): Promise<boolean>;
export {};
