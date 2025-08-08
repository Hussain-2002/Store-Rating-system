import { useAuth } from "@/hooks/useAuth";
import Navigation from "./Navigation";
import Sidebar from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user } = useAuth();

  return (
    <div className="bg-gray-50 font-sans">
      <Navigation />
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 overflow-hidden">
          <div className="flex-1 relative z-0 flex overflow-hidden">
            <main className="flex-1 relative z-0 overflow-y-auto focus:outline-none">
              {children}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
