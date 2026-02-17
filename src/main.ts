import * as core from '@actions/core';
import * as github from '@actions/github';
import { listCaches, deleteCache } from './caches';

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export async function run(): Promise<void> {
  try {
    const key = core.getInput('key', { required: true });
    const ref = core.getInput('ref') || undefined;
    const token = core.getInput('token', { required: true });

    const octokit = github.getOctokit(token);
    const { owner, repo } = github.context.repo;

    core.info(`Searching for caches with key prefix "${key}"${ref ? ` scoped to ref "${ref}"` : ''}...`);

    const caches = await listCaches(octokit, owner, repo, key, ref);

    if (caches.length === 0) {
      core.info('No matching caches found.');
      core.setOutput('deleted-count', '0');
      return;
    }

    core.info(`Found ${caches.length} matching cache(s).`);

    let deletedCount = 0;
    for (const cache of caches) {
      core.info(`Deleting cache: ${cache.key} (${formatBytes(cache.size_in_bytes)})...`);
      const success = await deleteCache(octokit, owner, repo, cache.id);
      if (success) {
        deletedCount++;
      }
    }

    core.info(`Successfully deleted ${deletedCount} of ${caches.length} cache(s).`);
    core.setOutput('deleted-count', String(deletedCount));
  } catch (error) {
    core.setFailed(`Action failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
