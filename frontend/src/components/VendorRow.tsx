import React from 'react';
import type { Vendor } from '../types';
import { Edit, Check, Upload, MoreVertical } from 'lucide-react';
import clsx from 'clsx';

interface VendorRowProps {
    vendor: Vendor;
    isSelected?: boolean;
    onToggleSelect?: () => void;
    visibleColumns: Set<string>;
    onEdit?: (vendor: Vendor) => void;
    onEditField?: (vendor: Vendor, field: 'status' | 'owners' | 'department' | 'description' | null) => void;
    onDeleteRequest?: (vendor: Vendor) => void;
    isMenuOpen?: boolean;
    onMenuToggle?: (isOpen: boolean) => void;
    className?: string;
}

const VendorRow: React.FC<VendorRowProps> = ({ vendor, isSelected, onToggleSelect, visibleColumns, onEdit, onEditField, onDeleteRequest, isMenuOpen = false, onMenuToggle, className }) => {
    const [menuPos, setMenuPos] = React.useState<{ top: number, right: number } | null>(null);
    const menuRef = React.useRef<HTMLDivElement>(null);
    const buttonRef = React.useRef<HTMLButtonElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node) && !buttonRef.current?.contains(event.target as Node)) {
                if (onMenuToggle) onMenuToggle(false);
            }
        };
        if (isMenuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isMenuOpen, onMenuToggle]);

    const handleAction = (action: string) => {
        if (onMenuToggle) onMenuToggle(false);
        if (action === 'delete') {
            if (onDeleteRequest) onDeleteRequest(vendor);
        } else if (onEditField) {
            if (action === 'edit_status') onEditField(vendor, 'status');
            else if (action === 'edit_owners') onEditField(vendor, 'owners');
            else if (action === 'edit_department') onEditField(vendor, 'department');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    return (
        <tr className={clsx("group border-b border-gray-100 transition-colors", isSelected ? "bg-[#f0f9f0]" : "bg-white hover:bg-gray-50", className)}>
            {/* Checkbox (Sticky) */}
            <td className={clsx("w-10 px-4 py-2 sticky-col-checkbox border-b border-r border-gray-200 cursor-pointer transition-colors", isSelected ? "bg-[#f0f9f0]" : "bg-white group-hover:bg-gray-50")} title="Select vendor">
                <input
                    type="checkbox"
                    className="rounded border-gray-300 cursor-pointer"
                    checked={!!isSelected}
                    onChange={onToggleSelect}
                    title={isSelected ? "Deselect vendor" : "Select vendor"}
                />
            </td>

            {/* Vendor Name (Sticky) - Always visible because it's locked */}
            <td className={clsx("px-4 py-4 sticky-col-vendor border-b border-r border-gray-200 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.1)] transition-colors", isSelected ? "bg-[#f0f9f0]" : "bg-white group-hover:bg-gray-50")}>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 shadow-sm shrink-0 overflow-hidden">
                        {vendor.vendor_name.substring(0, 1)}
                    </div>
                    <div className="flex flex-col cursor-pointer hover:opacity-70 transition-opacity" onClick={() => onEdit?.(vendor)}>
                        <span className="font-medium text-gray-900 text-sm whitespace-nowrap">{vendor.vendor_name}</span>
                        <span className="text-xs text-gray-500 truncate max-w-[150px]">{vendor.description || "Vendor"}</span>
                    </div>
                </div>
            </td>

            {/* Owners */}
            {visibleColumns.has('owners') && (
                <td className="px-4 py-4 text-sm text-gray-500 border-b border-r border-gray-200 whitespace-nowrap w-[140px]">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 overflow-hidden">
                            {
                                vendor.owners && vendor.owners.length > 0 ? (
                                    <>
                                        <div className="flex -space-x-2 overflow-hidden shrink-0">
                                            {vendor.owners.slice(0, 3).map((owner, idx) => (
                                                <div
                                                    key={idx}
                                                    className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-medium text-gray-600 border border-white cursor-pointer"
                                                    title={`Owner: ${owner.full_name}`}
                                                >
                                                    {owner.avatar_url ? <img src={owner.avatar_url} alt="" className="w-full h-full rounded-full" /> : owner.full_name.charAt(0)}
                                                </div>
                                            ))}
                                            {vendor.owners.length > 3 && (
                                                <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-medium text-gray-600 border border-white">
                                                    +{vendor.owners.length - 3}
                                                </div>
                                            )}
                                        </div>
                                        <span className="text-gray-900 truncate max-w-[80px]">
                                            {vendor.owners[0].full_name}{vendor.owners.length > 1 ? '...' : ''}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-gray-400">—</span>
                                )
                            }
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onEditField) onEditField(vendor, 'owners');
                            }}
                            className="text-gray-900 hover:bg-gray-200 p-1.5 rounded-full cursor-pointer transition-colors shrink-0"
                            title="Edit owners"
                        >
                            <Edit size={14} />
                        </button>
                    </div>
                </td>
            )}

            {/* 365-day spend */}
            {visibleColumns.has('spend_365_days') && (
                <td className="px-4 py-4 text-right text-sm text-gray-900 font-medium border-b border-r border-gray-200 whitespace-nowrap w-[140px]">
                    {formatCurrency(vendor.spend_365_days)}
                </td>
            )}

            {/* 30-day Spend */}
            {visibleColumns.has('spend_30_days') && (
                <td className="px-4 py-4 text-right text-sm text-gray-900 border-b border-r border-gray-200 whitespace-nowrap w-[140px]">
                    {formatCurrency(vendor.spend_30_days)}
                </td>
            )}

            {/* Description */}
            {visibleColumns.has('description') && (
                <td className="px-4 py-4 text-sm text-gray-900 border-b border-r border-gray-200 max-w-xs truncate w-[200px]">
                    <div className="flex justify-between items-center gap-2">
                        <div className="truncate" title={vendor.description || ""}>{vendor.description || "—"}</div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onEditField) onEditField(vendor, 'description');
                            }}
                            className="text-gray-900 hover:bg-gray-200 p-2 rounded-full cursor-pointer transition-colors"
                            title="Edit description"
                        >
                            <Edit size={16} />
                        </button>
                    </div>
                </td>
            )}

            {/* Department */}
            {visibleColumns.has('department') && (
                <td className="px-4 py-4 text-sm text-gray-900 border-b border-r border-gray-200 whitespace-nowrap w-[150px]">
                    <div className="flex items-center justify-between gap-2">
                        <span>{vendor.department?.name || "—"}</span>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onEditField) onEditField(vendor, 'department');
                            }}
                            className="text-gray-900 hover:bg-gray-200 p-1.5 rounded-full cursor-pointer transition-colors shrink-0"
                            title="Edit department"
                        >
                            <Edit size={14} />
                        </button>
                    </div>
                </td>
            )}

            {/* External ID */}
            {visibleColumns.has('external_id') && (
                <td className="px-4 py-4 text-sm text-gray-900 border-b border-r border-gray-200 whitespace-nowrap w-[120px]">
                    —
                </td>
            )}

            {/* Accounting ID */}
            {visibleColumns.has('accounting_id') && (
                <td className="px-4 py-4 text-sm text-gray-900 border-b border-r border-gray-200 whitespace-nowrap w-[120px]">
                    {vendor.category?.name || "—"}
                </td>
            )}

            {/* Contract */}
            {visibleColumns.has('contract') && (
                <td className="px-4 py-4 text-center border-b border-r border-gray-200 whitespace-nowrap w-[100px]">
                    <button className="text-gray-900 hover:bg-gray-200 p-2 rounded-full cursor-pointer" title="Upload contract">
                        <Upload size={16} />
                    </button>
                </td>
            )}

            {/* Vendor owner location */}
            {visibleColumns.has('location') && (
                <td className="px-4 py-4 text-sm text-gray-900 border-b border-r border-gray-200 whitespace-nowrap w-[140px]">
                    {vendor.location || "—"}
                </td>
            )}

            {/* Creation Date */}
            {visibleColumns.has('created_at') && (
                <td className="px-4 py-4 text-sm text-gray-900 whitespace-nowrap border-b border-r border-gray-200 w-[140px]">
                    {formatDate(vendor.created_at)}
                </td>
            )}

            {/* Payment Type */}
            {visibleColumns.has('payment_type') && (
                <td className="px-4 py-4 text-sm text-gray-900 border-b border-r border-gray-200 whitespace-nowrap w-[120px]">
                    {vendor.payment_type || "Card"}
                </td>
            )}

            {/* Vendor Status */}
            {visibleColumns.has('status') && (
                <td className="px-4 py-4 border-b border-r border-gray-200 whitespace-nowrap w-[140px]">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <span className="w-4 h-4 rounded-full flex items-center justify-center border border-green-600 text-[10px] text-green-600" title="Status: Active">
                                <Check size={10} />
                            </span>
                            <span className="capitalize">{vendor.status}</span>
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onEditField) onEditField(vendor, 'status');
                            }}
                            className="text-gray-900 hover:bg-gray-200 p-1.5 rounded-full cursor-pointer transition-colors shrink-0"
                            title="Edit status"
                        >
                            <Edit size={14} />
                        </button>
                    </div>
                </td>
            )}

            {/* Default Contact */}
            {visibleColumns.has('contact') && (
                <td className="px-4 py-4 text-sm text-gray-900 border-b border-r border-gray-200 whitespace-nowrap w-[160px]">
                    {vendor.contact_first_name ? `${vendor.contact_first_name} ${vendor.contact_last_name || ''}` : "—"}
                </td>
            )}

            {/* Tax Details */}
            {visibleColumns.has('tax_details') && (
                <td className="px-4 py-4 border-b border-r border-gray-200 text-center whitespace-nowrap w-[120px]">
                    <button className="text-gray-900 hover:bg-gray-200 p-2 rounded-full cursor-pointer" title="Edit tax details">
                        <Edit size={16} />
                    </button>
                </td>
            )}

            {/* Tax Verification */}
            {visibleColumns.has('tax_verification') && (
                <td className="px-4 py-4 text-sm text-gray-900 border-b border-r border-gray-200 whitespace-nowrap w-[140px]">
                    {vendor.tax_verification_status || "—"}
                </td>
            )}

            {/* 1099 (2026) */}
            {visibleColumns.has('is_1099_eligible_2025') && (
                <td className="px-4 py-4 text-sm text-gray-900 border-b border-r border-gray-200 whitespace-nowrap w-[100px]">
                    <div className="flex justify-between items-center">
                        {vendor.is_1099_eligible_2025 ? "Yes" : "No"}
                        <button className="text-gray-900 hover:bg-gray-200 p-2 rounded-full cursor-pointer" title="Edit 1099 eligibility (2026)">
                            <Edit size={16} />
                        </button>
                    </div>
                </td>
            )}

            {/* 1099 (2025) */}
            {visibleColumns.has('is_1099_eligible_2024') && (
                <td className="px-4 py-4 text-sm text-gray-700 border-b border-r border-gray-200 whitespace-nowrap w-[100px]">
                    <div className="flex justify-between items-center">
                        {vendor.is_1099_eligible_2024 ? "Yes" : "No"}
                        <button className="text-gray-900 hover:bg-gray-600 p-2 rounded-full cursor-pointer" title="Edit 1099 eligibility (2025)">
                            <Edit size={16} />
                        </button>
                    </div>
                </td>
            )}


            {/* Actions Menu (Sticky) */}
            <td className={clsx("px-2 py-4 border-b border-gray-200 w-[40px] min-w-[40px] sticky-col-actions transition-colors", isSelected ? "bg-[#f0f9f0]" : "bg-white group-hover:bg-gray-50")}>
                <div className="relative">
                    <button
                        ref={buttonRef}
                        onClick={(e) => {
                            e.stopPropagation();
                            if (!isMenuOpen) {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setMenuPos({ top: rect.bottom + 5, right: window.innerWidth - rect.right });
                                if (onMenuToggle) onMenuToggle(true);
                            } else {
                                if (onMenuToggle) onMenuToggle(false);
                            }
                        }}
                        className={clsx("p-2 rounded-full transition-colors flex items-center justify-center", isMenuOpen ? "bg-gray-200 text-gray-900" : "text-gray-400 hover:bg-gray-100 hover:text-gray-900")}
                    >
                        <MoreVertical size={16} />
                    </button>

                    {isMenuOpen && menuPos && (
                        <div
                            ref={menuRef}
                            style={{ position: 'absolute', top: '100%', right: 0 }}
                            className="bg-white border border-gray-200 shadow-xl z-[10001] animate-in fade-in slide-in-from-top-2 overflow-hidden py-1 w-48 mt-1"
                        >
                            <button
                                onClick={(e) => { e.stopPropagation(); handleAction('edit_status'); }}
                                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                            >
                                Edit status
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); handleAction('edit_owners'); }}
                                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                            >
                                Edit owners
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); handleAction('edit_department'); }}
                                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                            >
                                Edit department
                            </button>
                            <div className="my-1 border-t border-gray-100"></div>
                            <button
                                onClick={(e) => { e.stopPropagation(); handleAction('delete'); }}
                                className="w-full text-left px-4 py-2.5 text-sm text-[#ce3f00] hover:bg-[#fff5f2] flex items-center gap-2 transition-colors"
                            >
                                Delete vendor
                            </button>
                        </div>
                    )}
                </div>
            </td>
        </tr>
    );
};

export default VendorRow;
