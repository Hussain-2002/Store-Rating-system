import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import DataTable from "@/components/DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import AddUserModal from "@/components/modals/AddUserModal";
import { Plus } from "lucide-react";
import type { User } from "@shared/schema";

export default function UserManagement() {
  const [showAddUser, setShowAddUser] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800";
      case "store_owner":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin":
        return "Administrator";
      case "store_owner":
        return "Store Owner";
      default:
        return "User";
    }
  };

  const userColumns = [
    {
      key: "name",
      label: "User",
      sortable: true,
      render: (user: User) => (
        <div className="flex items-center">
          <Avatar className="w-10 h-10">
            <AvatarFallback>
              {user.name.split(" ").map(n => n[0]).join("").toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{user.name}</div>
            <div className="text-sm text-gray-500">{user.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: "address",
      label: "Address",
    },
    {
      key: "role",
      label: "Role",
      sortable: true,
      render: (user: User) => (
        <Badge className={getRoleBadgeColor(user.role)}>
          {getRoleLabel(user.role)}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      sortable: true,
      render: (user: User) => (
        <span className="text-sm text-gray-500">
          {new Date(user.createdAt!).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (user: User) => (
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">View</Button>
          <Button variant="outline" size="sm">Edit</Button>
        </div>
      ),
    },
  ];

  const filterOptions = [
    { label: "Administrators", value: "admin" },
    { label: "Users", value: "user" },
    { label: "Store Owners", value: "store_owner" },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-600 mt-1">Manage all users on the platform</p>
          </div>
          <Button onClick={() => setShowAddUser(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6">
            <DataTable
              data={users}
              columns={userColumns}
              searchable
              searchPlaceholder="Search users by name, email, or address..."
              filterable
              filterOptions={filterOptions}
              pagination
              pageSize={10}
            />
          </div>
        </div>
      </div>

      <AddUserModal 
        open={showAddUser} 
        onOpenChange={setShowAddUser} 
      />
    </div>
  );
}
