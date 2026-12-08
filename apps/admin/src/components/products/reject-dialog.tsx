"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

// Rejecting needs a reason: the vendor sees it and fixes the product.
export default function RejectDialog({
  open,
  count,
  onClose,
  onConfirm,
}: {
  open: boolean;
  count: number;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setReason("");
          onClose();
        }
      }}
    >
      <DialogContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reason.trim()) return;
            onConfirm(reason.trim());
            setReason("");
          }}
          className="grid gap-4"
        >
          <DialogHeader>
            <DialogTitle>{count > 1 ? `Reject ${count} products` : "Reject this product"}</DialogTitle>
            <DialogDescription>The vendor sees this reason, so they know what to fix.</DialogDescription>
          </DialogHeader>
          <Textarea
            autoFocus
            required
            rows={4}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. The photos are blurry. Please upload clear photos on a plain background."
            aria-label="Reason for rejecting"
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={!reason.trim()}>
              Reject
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
