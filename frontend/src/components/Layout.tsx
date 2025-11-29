// frontend/src/components/Layout.tsx
import type { ReactNode } from 'react';
import NavBar from './NavBar';

interface LayoutProps {
    children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => (
    <div id="app-container">
        <NavBar />

        {/* === Page Content === */}
        <main className="container" style={{padding: '16px', margin: '0 auto'}}>
            {children}
        </main>
    </div>
);

export default Layout;