import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  return (
    <div className="layout">
      <header className="header">
        <h1 className="logo" onClick={() => navigate('/')}>
          CartPilot
        </h1>
        <p className="tagline">E2E Automation Demo</p>
      </header>
      <main className="main">{children}</main>
    </div>
  );
}
