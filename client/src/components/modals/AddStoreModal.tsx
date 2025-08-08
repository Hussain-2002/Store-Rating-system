import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import AddStoreForm from "@/components/forms/AddStoreForm";
import type { InsertStore } from "@shared/schema";

interface AddStoreModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddStoreModal({ open, onOpenChange }: AddStoreModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createStoreMutation = useMutation({
    mutationFn: async (storeData: InsertStore) => {
      await apiRequest("POST", "/api/stores", storeData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stores"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      onOpenChange(false);
      toast({
        title: "Store created",
        description: "The new store has been successfully created.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create store",
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Store</DialogTitle>
        </DialogHeader>
        <AddStoreForm
          onSubmit={createStoreMutation.mutate}
          isLoading={createStoreMutation.isPending}
          error={createStoreMutation.error}
        />
      </DialogContent>
    </Dialog>
  );
}
