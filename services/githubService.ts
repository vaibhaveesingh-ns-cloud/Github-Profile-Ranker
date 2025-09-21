import type { GitHubUser, GitHubRepo, ProfileStats } from '../types';

const GITHUB_API_BASE = 'https://api.github.com';

async function fetchGitHubAPI<T,>(endpoint: string): Promise<T> {
  const response = await fetch(`${GITHUB_API_BASE}${endpoint}`, {
    headers: {
      'Accept': 'application/vnd.github.v3+json',
    },
  });
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`GitHub user or resource not found at ${endpoint}.`);
    }
    if (response.status === 403) {
      throw new Error(`GitHub API rate limit exceeded. Please wait a while before trying again.`);
    }
    throw new Error(`GitHub API error: ${response.statusText}`);
  }
  return response.json();
}


export const getProfileStats = async (username: string): Promise<ProfileStats> => {
  const user = await fetchGitHubAPI<GitHubUser>(`/users/${username}`);
  
  // Fetch repositories and filter out forks
  const repos = await fetchGitHubAPI<GitHubRepo[]>(`/users/${username}/repos?per_page=100`);
  const nonForkedRepos = repos.filter(repo => !repo.fork).length;

  return {
    username: user.login,
    avatar_url: user.avatar_url,
    html_url: user.html_url,
    name: user.name,
    bio: user.bio,
    followers: user.followers,
    public_repos: user.public_repos,
    nonForkedRepos: nonForkedRepos,
  };
};
