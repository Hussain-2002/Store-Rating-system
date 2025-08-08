import { useQuery } from "@tanstack/react-query";
import StatsCard from "@/components/StatsCard";
import DataTable from "@/components/DataTable";
import { Button } from "@/components/ui/button";
import { Users, Store, Star, Plus, UserPlus } from "lucide-react";
import { useState } from "react";
import AddStoreModal from "@/components/modals/AddStoreModal";
import AddUserModal from "@/components/modals/AddUserModal";
import StarRating from "@/components/StarRating";
import type { DashboardStats, StoreWithRating } from "@shared/schema";

export default function AdminDashboard() {
  const [showAddStore, setShowAddStore] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: stores = [] } = useQuery<StoreWithRating[]>({
    queryKey: ["/api/stores"],
  });

  const storeColumns = [
    {
      key: "name",
      label: "Store Name",
      sortable: true,
      render: (store: StoreWithRating) => (
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600" />
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{store.name}</div>
            <div className="text-sm text-gray-500">Store</div>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      label: "Email",
      sortable: true,
    },
    {
      key: "address",
      label: "Address",
    },
    {
      key: "averageRating",
      label: "Rating",
      sortable: true,
      render: (store: StoreWithRating) => (
        <div className="flex items-center space-x-2">
          <StarRating rating={store.averageRating || 0} readonly size="sm" />
          <span className="text-sm text-gray-600">
            {store.averageRating ? store.averageRating.toFixed(1) : "No ratings"}
          </span>
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (store: StoreWithRating) => (
        <div className="flex space-x-2">
          <Button variant="outline" size="sm">View</Button>
          <Button variant="outline" size="sm">Edit</Button>
          <Button variant="destructive" size="sm">Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">System Administrator Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage stores, users, and monitor platform activity</p>
          </div>
          <div className="flex space-x-3">
            <Button onClick={() => setShowAddStore(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Store
            </Button>
            <Button onClick={() => setShowAddUser(true)} className="bg-green-600 hover:bg-green-700">
              <UserPlus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatsCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            icon={Users}
            color="blue"
            trend={{ value: "12% from last month", isPositive: true }}
          />
          <StatsCard
            title="Total Stores"
            value={stats?.totalStores || 0}
            icon={Store}
            color="green"
            trend={{ value: "8% from last month", isPositive: true }}
          />
          <StatsCard
            title="Total Ratings"
            value={stats?.totalRatings || 0}
            icon={Star}
            color="orange"
            trend={{ value: "24% from last month", isPositive: true }}
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Store Management</h2>
          </div>
          <div className="p-6">
            <DataTable
              data={stores}
              columns={storeColumns}
              searchable
              searchPlaceholder="Search stores..."
              pagination
              pageSize={10}
            />
          </div>
        </div>
      </div>

      <AddStoreModal 
        open={showAddStore} 
        onOpenChange={setShowAddStore} 
      />
      <AddUserModal 
        open={showAddUser} 
        onOpenChange={setShowAddUser} 
      />
    </div>
  );
}
