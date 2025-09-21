import React, { useState, useCallback } from 'react';
import type { RankedProfile, ProfileStats, GeminiRank } from './types';
import { getProfileStats } from './services/githubService';
import { rankProfilesWithGemini } from './services/geminiService';
import { UserInputForm } from './components/UserInputForm';
import { ProfileCard } from './components/ProfileCard';
import { Loader } from './components/Loader';
import { GithubIcon } from './components/icons/GithubIcon';

const App: React.FC = () => {
  const [usernames, setUsernames] = useState<string[]>(['taylorotwell', 'getify', 'yyx990803', 'gaearon']);
  const [rankedProfiles, setRankedProfiles] = useState<RankedProfile[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleAddUser = (username: string): boolean => {
    if (usernames.includes(username)) {
      return false;
    }
    setUsernames(prev => [...prev, username]);
    return true;
  };

  const handleRemoveUser = (username: string) => {
    setUsernames(prev => prev.filter(u => u !== username));
  };

  const handleAnalyze = useCallback(async () => {
    if (usernames.length < 2) {
      setError("Please add at least two users to rank.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setRankedProfiles(null);

    const profilesData: ProfileStats[] = [];
    try {
      for (const username of usernames) {
        setLoadingMessage(`Fetching data for ${username}...`);
        const stats = await getProfileStats(username);
        profilesData.push(stats);
      }

      setLoadingMessage('Gemini AI is analyzing and ranking profiles...');
      const geminiRanks = await rankProfilesWithGemini(profilesData);
      
      const finalRankedProfiles = geminiRanks.map(rankInfo => {
        const profileData = profilesData.find(p => p.username.toLowerCase() === rankInfo.username.toLowerCase());
        if (!profileData) {
            throw new Error(`AI returned a rank for a user not in the original list: ${rankInfo.username}`);
        }
        return { ...profileData, ...rankInfo };
      }).sort((a, b) => a.rank - b.rank);

      setRankedProfiles(finalRankedProfiles);

    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [usernames]);


  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans p-4 sm:p-8">
      <div className="container mx-auto max-w-4xl">
        <header className="text-center mb-10">
          <div className="flex items-center justify-center gap-4">
            <GithubIcon className="w-12 h-12 text-cyan-400" />
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-white">GitHub Profile Ranker</h1>
              <p className="text-slate-400 mt-2">Powered by Gemini AI</p>
            </div>
          </div>
        </header>

        <main>
          <UserInputForm 
            usernames={usernames}
            onAddUser={handleAddUser}
            onRemoveUser={handleRemoveUser}
            onAnalyze={handleAnalyze}
            isLoading={isLoading}
          />
          
          <div className="mt-10">
            {isLoading && <Loader message={loadingMessage} />}
            {error && (
              <div className="bg-red-900/50 border border-red-500 text-red-300 p-4 rounded-lg text-center">
                <p className="font-bold">An Error Occurred</p>
                <p>{error}</p>
              </div>
            )}

            {rankedProfiles && (
              <div className="space-y-6">
                <h2 className="text-3xl font-bold text-center">Ranking Results</h2>
                {rankedProfiles.map(profile => (
                  <ProfileCard key={profile.username} profile={profile} />
                ))}
              </div>
            )}

            {!isLoading && !rankedProfiles && !error && (
               <div className="text-center text-slate-500 mt-12 p-8 border-2 border-dashed border-slate-700 rounded-lg">
                <p>Ready to rank some GitHub profiles!</p>
                <p className="text-sm">Add usernames above and click "Analyze & Rank Profiles" to see the magic happen.</p>
              </div>
            )}
          </div>
        </main>

        <footer className="text-center mt-12 text-slate-500 text-sm">
          <p>Built by a world-class senior frontend React engineer.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
