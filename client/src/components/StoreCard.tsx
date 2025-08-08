import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StarRating from "./StarRating";
import type { StoreWithRating } from "@shared/schema";

interface StoreCardProps {
  store: StoreWithRating;
  onRate?: (storeId: string, rating: number) => void;
  userRating?: number | null;
}

export default function StoreCard({ store, onRate, userRating }: StoreCardProps) {
  const handleRatingChange = (rating: number) => {
    onRate?.(store.id, rating);
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600"></div>
      
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">{store.name}</h3>
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            Open
          </Badge>
        </div>
        
        <p className="text-gray-600 text-sm mb-4">{store.address}</p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <StarRating rating={store.averageRating || 0} readonly />
            <span className="text-sm text-gray-600">
              {store.averageRating ? store.averageRating.toFixed(1) : "No ratings"}
            </span>
            <span className="text-sm text-gray-500">
              ({store.totalRatings} reviews)
            </span>
          </div>
        </div>
        
        {onRate && (
          <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Your Rating:</p>
                <StarRating 
                  rating={userRating || 0} 
                  onRatingChange={handleRatingChange}
                />
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => userRating && handleRatingChange(userRating)}
              >
                {userRating ? "Update Rating" : "Submit Rating"}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
