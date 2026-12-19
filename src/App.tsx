import { ProfileCard } from './components/ProfileCard';
import { ThemeToggle } from './components/ThemeToggle';
import portrait from './assets/amritesh-gautam.webp';

const profile = {
  name: 'Amritesh Gautam',
  role: 'Software Engineer',
  skills: ['TypeScript', 'React', 'Node.js'],
  portrait,
  portfolioUrl: 'https://amritesh.cv/',
  experience: [
    { role: 'Software Engineer (Contract)', organization: 'UK stealth startup', detail: 'Jan–Jul 2026' },
    { role: 'Full-Stack Intern', organization: 'Dodox.in', detail: 'Nov–Dec 2025' },
  ],
};

export function App() {
  return (
    <main className="grid min-h-svh place-items-center px-3 py-4 sm:px-6 sm:py-8">
      <div className="w-full min-w-0 max-w-[26rem]">
        <div className="mb-1 flex justify-end">
          <ThemeToggle />
        </div>
        <ProfileCard {...profile} />
      </div>
    </main>
  );
}
