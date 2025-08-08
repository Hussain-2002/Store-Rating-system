import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import StarRating from "@/components/StarRating";
import DataTable from "@/components/DataTable";
import type { StoreWithRating, RatingWithDetails } from "@shared/schema";

export default function StoreOwnerDashboard() {
  const { user } = useAuth();

  const { data: stores = [] } = useQuery<StoreWithRating[]>({
    queryKey: ["/api/stores"],
  });

  const myStore = stores[0]; // Store owners should only have one store

  const { data: ratings = [] } = useQuery<RatingWithDetails[]>({
    queryKey: ["/api/ratings/store", myStore?.id],
    enabled: !!myStore?.id,
  });

  const ratingColumns = [
    {
      key: "user",
      label: "Customer",
      render: (rating: RatingWithDetails) => (
        <div className="flex items-center">
          <Avatar className="w-10 h-10">
            <AvatarFallback>
              {rating.user.name.split(" ").map(n => n[0]).join("").toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{rating.user.name}</p>
            <p className="text-sm text-gray-500">{rating.user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "rating",
      label: "Rating",
      render: (rating: RatingWithDetails) => (
        <div className="flex items-center space-x-2">
          <StarRating rating={rating.rating} readonly size="sm" />
          <span className="text-sm text-gray-600">{rating.rating}</span>
        </div>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      render: (rating: RatingWithDetails) => (
        <span className="text-sm text-gray-500">
          {new Date(rating.createdAt!).toLocaleDateString()}
        </span>
      ),
    },
  ];

  if (!myStore) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-500">No store assigned to your account.</p>
          <p className="text-sm text-gray-400 mt-2">Contact an administrator for assistance.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Store Dashboard</h1>
            <p className="text-gray-600 mt-1">Monitor your store's ratings and customer feedback</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Store Overview */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-20 h-20 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600"></div>
                <div className="ml-4">
                  <h2 className="text-xl font-semibold text-gray-900">{myStore.name}</h2>
                  <p className="text-gray-600">{myStore.address}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end mb-2">
                  <StarRating rating={myStore.averageRating || 0} readonly />
                  <span className="ml-2 text-2xl font-bold text-gray-900">
                    {myStore.averageRating ? myStore.averageRating.toFixed(1) : "No ratings"}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  {myStore.totalRatings} customer rating{myStore.totalRatings !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Ratings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Customer Ratings</h3>
          </div>
          <div className="p-6">
            {ratings.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No ratings yet.</p>
                <p className="text-sm text-gray-400 mt-2">Encourage customers to rate your store!</p>
              </div>
            ) : (
              <DataTable
                data={ratings}
                columns={ratingColumns}
                pagination
                pageSize={10}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
