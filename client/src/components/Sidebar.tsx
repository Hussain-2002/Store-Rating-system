import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Store, 
  Users, 
  Star, 
  Settings, 
  LogOut 
} from "lucide-react";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const adminNavigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { name: "Manage Stores", href: "/stores", icon: Store },
    { name: "Manage Users", href: "/users", icon: Users },
  ];

  const userNavigation = [
    { name: "Store Directory", href: "/stores", icon: Store },
  ];

  const storeOwnerNavigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
  ];

  const getNavigation = () => {
    switch (user?.role) {
      case "admin":
        return adminNavigation;
      case "user":
        return userNavigation;
      case "store_owner":
        return storeOwnerNavigation;
      default:
        return [];
    }
  };

  const navigation = getNavigation();

  const getRoleTitle = () => {
    switch (user?.role) {
      case "admin":
        return "System Admin";
      case "user":
        return "User";
      case "store_owner":
        return "Store Owner";
      default:
        return "";
    }
  };

  return (
    <div className="hidden lg:flex lg:flex-shrink-0">
      <div className="flex flex-col w-64 bg-white border-r border-gray-200">
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <div className="flex-1 px-3 space-y-1">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-2">
              {getRoleTitle()}
            </div>
            
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href || 
                (item.href === "/dashboard" && location === "/");
              
              return (
                <Link 
                  key={item.name} 
                  href={item.href}
                  className={cn(
                    "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
            
            <div className="pt-4 border-t border-gray-200">
              <Link href="/profile" className="text-gray-600 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors">
                <Settings className="mr-3 h-5 w-5" />
                Profile Settings
              </Link>
              <button
                onClick={logout}
                className="w-full text-left text-gray-600 hover:bg-gray-50 hover:text-gray-900 group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors"
              >
                <LogOut className="mr-3 h-5 w-5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
