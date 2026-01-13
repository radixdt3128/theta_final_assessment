import React from 'react';

interface DeleteConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    vendorName: string;
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({ isOpen, onClose, onConfirm, vendorName }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
            <div className="bg-white  shadow-xl w-[440px] animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 pt-6 pb-4">
                    <h2 className="text-xl font-medium text-gray-900">Delete vendor?</h2>
                </div>

                {/* Body */}
                <div className="px-6 pb-6">
                    <p className="text-sm text-gray-700 leading-relaxed">
                        Ramp will delete all information associated with the vendor.
                        Bills that are paid or archived will not be deleted.
                    </p>
                    <p className="text-sm text-gray-700 mt-4">
                        This action cannot be undone.
                    </p>
                </div>

                {/* Footer */}
                <div className="px-6 pb-6 flex justify-between gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-900 hover:underline underline-offset-4"
                    >
                        Never mind
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-5 py-2 border-2 border-red-600 text-red-600 hover:bg-red-50 font-medium text-sm transition-colors"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmModal;
