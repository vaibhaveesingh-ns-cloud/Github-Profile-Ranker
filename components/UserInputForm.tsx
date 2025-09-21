import React, { useState } from 'react';
import { GithubIcon } from './icons/GithubIcon';

interface UserInputFormProps {
  usernames: string[];
  onAddUser: (username: string) => boolean;
  onRemoveUser: (username: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
}

export const UserInputForm: React.FC<UserInputFormProps> = ({
  usernames,
  onAddUser,
  onRemoveUser,
  onAnalyze,
  isLoading,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() === '') return;
    
    const success = onAddUser(inputValue.trim().toLowerCase());
    if (success) {
      setInputValue('');
      setError(null);
    } else {
      setError(`User "${inputValue.trim()}" is already in the list.`);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    if (error) {
      setError(null);
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-800/50 rounded-lg p-6 shadow-lg backdrop-blur-sm">
      <form onSubmit={handleAddUser} className="flex gap-4 mb-4">
        <div className="relative flex-grow">
          <GithubIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            placeholder="Enter GitHub username..."
            className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-md transition disabled:bg-slate-600 disabled:cursor-not-allowed"
          disabled={isLoading || !inputValue}
        >
          Add User
        </button>
      </form>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
      
      <div className="mb-6 space-y-2">
        <h3 className="text-lg font-semibold text-slate-300">Users to Rank:</h3>
        {usernames.length === 0 ? (
          <p className="text-slate-400 italic">No users added yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {usernames.map((user) => (
              <li key={user} className="flex items-center bg-slate-700 rounded-full px-3 py-1 text-sm">
                <span>{user}</span>
                <button 
                  onClick={() => onRemoveUser(user)}
                  className="ml-2 text-slate-400 hover:text-red-400 transition"
                  disabled={isLoading}
                  aria-label={`Remove ${user}`}
                >
                  &times;
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        onClick={onAnalyze}
        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-md transition text-lg disabled:bg-slate-600 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        disabled={isLoading || usernames.length < 2}
      >
        {isLoading ? 'Analyzing...' : 'Analyze & Rank Profiles'}
      </button>
      {usernames.length < 2 && <p className="text-xs text-slate-400 text-center mt-2">Please add at least two users to rank.</p>}
    </div>
  );
};
