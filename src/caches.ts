import * as core from '@actions/core';
import { GitHub } from '@actions/github/lib/utils';
import { ActionCache } from './types';

type Octokit = InstanceType<typeof GitHub>;

export async function listCaches(
  octokit: Octokit,
  owner: string,
  repo: string,
  key: string,
  ref?: string,
): Promise<ActionCache[]> {
  const allCaches: ActionCache[] = [];
  let page = 1;

  for (;;) {
    const response = await octokit.rest.actions.getActionsCacheList({
      owner,
      repo,
      key,
      ...(ref ? { ref } : {}),
      per_page: 100,
      page,
    });

    const caches = response.data.actions_caches;
    if (caches.length === 0) break;

    for (const cache of caches) {
      if (cache.id != null && cache.key != null) {
        allCaches.push({
          id: cache.id,
          ref: cache.ref ?? '',
          key: cache.key,
          version: cache.version ?? '',
          last_accessed_at: cache.last_accessed_at ?? '',
          created_at: cache.created_at ?? '',
          size_in_bytes: cache.size_in_bytes ?? 0,
        });
      }
    }

    if (caches.length < 100) break;
    page++;
  }

  return allCaches;
}

export async function deleteCache(octokit: Octokit, owner: string, repo: string, cacheId: number): Promise<boolean> {
  try {
    await octokit.rest.actions.deleteActionsCacheById({
      owner,
      repo,
      cache_id: cacheId,
    });
    return true;
  } catch (error) {
    core.warning(`Failed to delete cache ID ${cacheId}: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}
