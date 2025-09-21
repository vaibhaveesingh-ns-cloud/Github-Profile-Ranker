import React from 'react';
import type { RankedProfile } from '../types';
import { GithubIcon } from './icons/GithubIcon';

interface ProfileCardProps {
  profile: RankedProfile;
}

const StatItem: React.FC<{ label: string; value: number | string }> = ({ label, value }) => (
  <div className="text-center">
    <p className="text-2xl font-bold text-cyan-400">{value}</p>
    <p className="text-xs text-slate-400 uppercase tracking-wider">{label}</p>
  </div>
);


export const ProfileCard: React.FC<ProfileCardProps> = ({ profile }) => {
  const rankColor = () => {
    switch(profile.rank) {
      case 1: return 'border-yellow-400 bg-yellow-400/10';
      case 2: return 'border-slate-400 bg-slate-400/10';
      case 3: return 'border-orange-400 bg-orange-400/10';
      default: return 'border-slate-700 bg-slate-800/50';
    }
  };

  const rankTextColor = () => {
    switch(profile.rank) {
        case 1: return 'text-yellow-400';
        case 2: return 'text-slate-300';
        case 3: return 'text-orange-400';
        default: return 'text-slate-500';
    }
  }

  return (
    <div className={`border-2 ${rankColor()} rounded-xl p-6 shadow-lg backdrop-blur-sm transition-all duration-300 hover:border-cyan-500 hover:shadow-cyan-500/10`}>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="flex-shrink-0 text-center">
          <p className={`text-6xl font-black ${rankTextColor()}`}>#{profile.rank}</p>
          <img src={profile.avatar_url} alt={profile.username} className="w-24 h-24 rounded-full mt-2 border-4 border-slate-600" />
        </div>
        <div className="flex-grow text-center sm:text-left">
          <a href={profile.html_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-2xl font-bold hover:text-cyan-400 transition">
            {profile.name || profile.username} 
            <GithubIcon className="w-5 h-5" />
          </a>
          {profile.name && <p className="text-slate-400">@{profile.username}</p>}
          <p className="text-slate-300 mt-2 text-sm">{profile.bio || 'No bio available.'}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 my-6 py-4 border-y border-slate-700">
        <StatItem label="Followers" value={profile.followers} />
        <StatItem label="Total Repos" value={profile.public_repos} />
        <StatItem label="Original Repos" value={profile.nonForkedRepos} />
      </div>

      <div>
        <h4 className="font-semibold text-slate-300 mb-2">AI Justification:</h4>
        <p className="text-slate-400 text-sm italic bg-slate-800 p-3 rounded-md">"{profile.justification}"</p>
      </div>
    </div>
  );
};
