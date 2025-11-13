"use client";
import React from "react";

interface RemoveConfirmationModalProps {
  homeName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function RemoveConfirmationModal({
  homeName,
  onCancel,
  onConfirm,
}: RemoveConfirmationModalProps) {
  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-white/20 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg shadow-xl text-center w-[400px]">
        <h3 className="text-2xl font-bold mb-6 text-red-600">Confirm Removal</h3>
        <p className="text-xl mb-8">
          Are you sure you want to remove <span className="font-bold">{homeName}</span>?
        </p>
        <div className="flex justify-between">
          <button
            onClick={onCancel}
            className="bg-gray-400 text-white px-4 py-2 rounded font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="bg-red-600 text-white px-4 py-2 rounded font-semibold"
          >
            Yes, Remove
          </button>
        </div>
      </div>
    </div>
  );
}
