import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import DataTable from "@/components/DataTable";
import StarRating from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import AddStoreModal from "@/components/modals/AddStoreModal";
import { Plus } from "lucide-react";
import type { StoreWithRating } from "@shared/schema";

export default function StoreManagement() {
  const [showAddStore, setShowAddStore] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stores = [], isLoading } = useQuery<StoreWithRating[]>({
    queryKey: ["/api/stores"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (storeId: string) => {
      await apiRequest("DELETE", `/api/stores/${storeId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stores"] });
      toast({
        title: "Store deleted",
        description: "The store has been successfully deleted.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete store",
        variant: "destructive",
      });
    },
  });

  const handleDelete = (storeId: string) => {
    if (confirm("Are you sure you want to delete this store? This action cannot be undone.")) {
      deleteMutation.mutate(storeId);
    }
  };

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
          <Button 
            variant="destructive" 
            size="sm"
            onClick={() => handleDelete(store.id)}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Deleting..." : "Delete"}
          </Button>
        </div>
      ),
    },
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
            <h1 className="text-2xl font-bold text-gray-900">Store Management</h1>
            <p className="text-gray-600 mt-1">Manage all stores on the platform</p>
          </div>
          <Button onClick={() => setShowAddStore(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Store
          </Button>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6">
            <DataTable
              data={stores}
              columns={storeColumns}
              searchable
              searchPlaceholder="Search stores by name, email, or address..."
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
    </div>
  );
}
