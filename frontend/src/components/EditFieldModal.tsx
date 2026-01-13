import React, { useState, useEffect } from 'react';
import { X, ChevronsUpDown, Check, Search } from 'lucide-react';
import clsx from 'clsx';
import api from '../api';
import type { Vendor } from '../types';

interface EditFieldModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    vendor: Vendor | null;
    field: 'status' | 'owners' | 'department' | 'description' | null;
}

const EditFieldModal: React.FC<EditFieldModalProps> = ({ isOpen, onClose, onSuccess, vendor, field }) => {
    const [loading, setLoading] = useState(false);
    const [value, setValue] = useState<any>(null);
    const [options, setOptions] = useState<{ id: string; label: string;[key: string]: any }[]>([]);
    const [search, setSearch] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownButtonRef = React.useRef<HTMLButtonElement>(null);
    const [dropdownPos, setDropdownPos] = React.useState<{ top: number; left: number; width: number } | null>(null);

    // Initial Data Setup
    useEffect(() => {
        if (isOpen && vendor && field) {
            fetchOptions();
            initializeValue();
        } else {
            setValue(null);
            setOptions([]);
            setSearch('');
        }
    }, [isOpen, vendor, field]);

    const initializeValue = () => {
        if (!vendor) return;
        switch (field) {
            case 'status':
                setValue(vendor.status);
                break;
            case 'owners':
                setValue(vendor.owner_ids || []);
                break;
            case 'department':
                setValue(vendor.department_id);
                break;
            case 'description':
                setValue(vendor.description || '');
                break;
        }
    };

    const fetchOptions = async () => {
        if (!field) return;
        try {
            let res;
            switch (field) {
                case 'status':
                    setOptions([
                        { id: 'active', label: 'Active' },
                        { id: 'inactive', label: 'Inactive' }
                    ]);
                    break;
                case 'owners':
                    res = await api.get('/vendors/owners');
                    setOptions(res.data.map((o: any) => ({ id: o.id, label: o.full_name, ...o })));
                    break;
                case 'department':
                    res = await api.get('/vendors/departments');
                    setOptions(res.data.map((d: any) => ({ id: d.id, label: d.name, ...d })));
                    break;
            }
        } catch (error) {
            console.error("Failed to fetch options", error);
        }
    };

    const handleSave = async () => {
        if (!vendor || !field) return;
        setLoading(true);
        try {
            const payload: any = {};
            switch (field) {
                case 'status': payload.status = value; break;
                case 'owners': payload.owner_ids = value; break;
                case 'department': payload.department_id = value; break;
                case 'description': payload.description = value; break;
            }

            await api.patch(`/vendors/${vendor.id}`, payload);
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Failed to update vendor", error);
            // Silently fail or show a non-intrusive error message
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !vendor || !field) return null;

    const getTitle = () => {
        switch (field) {
            case 'status': return 'Edit vendor status';
            case 'owners': return `Edit owners for ${vendor.vendor_name}`;
            case 'department': return `Edit department for ${vendor.vendor_name}`; // Adjusted to match "1 vendor" style if needed
            case 'description': return 'Edit description';
            default: return 'Edit';
        }
    };

    const getLabel = () => {
        switch (field) {
            case 'status': return 'Vendor status*';
            case 'owners': return 'Owners';
            case 'department': return 'Department (required)';
            default: return '';
        }
    };

    // Filter Logic
    const filteredOptions = options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
            <div className="bg-white shadow-xl w-[500px] animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-5 flex justify-between items-start">
                    <div>
                        <h2 className="text-xl font-medium text-gray-900">{getTitle()}</h2>
                        {field !== 'status' && field !== 'description' && (
                            <p className="text-sm text-gray-500 mt-1">Updating this field will override existing values</p>
                        )}
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded transition-colors text-gray-400 hover:text-gray-600">
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-2 pb-8">
                    {field === 'description' ? (
                        <textarea
                            className="w-full border border-gray-300 p-3 text-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none min-h-[100px]"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            placeholder="Enter description"
                        />
                    ) : (
                        <div className="border border-gray-300 px-3 py-2 focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900 relative">
                            <span className="text-[10px] text-gray-500 block mb-1">{getLabel()}</span>

                            {/* Dropdown Trigger */}
                            <button
                                ref={dropdownButtonRef}
                                onClick={() => {
                                    if (!isDropdownOpen && dropdownButtonRef.current) {
                                        const rect = dropdownButtonRef.current.getBoundingClientRect();
                                        setDropdownPos({ top: rect.bottom + 4, left: rect.left, width: rect.width });
                                    }
                                    setIsDropdownOpen(!isDropdownOpen);
                                }}
                                className="w-full flex items-center justify-between outline-none text-left"
                            >
                                <div className="flex flex-wrap gap-1.5 min-h-[24px]">
                                    {field === 'owners' && Array.isArray(value) && value.length > 0 ? (
                                        value.map((id: string) => {
                                            const opt = options.find(o => o.id === id);
                                            return opt ? (
                                                <span key={id} className="bg-gray-100 px-2 py-0.5 text-sm text-gray-900 flex items-center gap-1">
                                                    {opt.label}
                                                    <X
                                                        size={12}
                                                        className="cursor-pointer hover:text-red-500"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setValue(value.filter((v: string) => v !== id));
                                                        }}
                                                    />
                                                </span>
                                            ) : null;
                                        })
                                    ) : (
                                        <span className={
                                            (field === 'owners' && Array.isArray(value) && value.length > 0) ||
                                                (field !== 'owners' && value)
                                                ? "text-gray-900 text-base"
                                                : "text-gray-400 italic"
                                        }>
                                            {field === 'owners'
                                                ? 'Select owners...'
                                                : (options.find(o => o.id === value)?.label || 'Select...')}
                                        </span>
                                    )}
                                </div>
                                <ChevronsUpDown size={16} className="text-gray-400 shrink-0" />
                            </button>

                        </div>
                    )}
                </div>

                {/* Dropdown Menu - Rendered outside modal with fixed positioning */}
                {isDropdownOpen && dropdownPos && field !== 'description' && (
                    <div
                        style={{
                            position: 'fixed',
                            top: dropdownPos.top,
                            left: dropdownPos.left,
                            width: dropdownPos.width
                        }}
                        className="bg-white border border-gray-200 shadow-xl z-[9999] max-h-[200px] flex flex-col"
                    >
                        {(options.length > 10 || field !== 'status') && (
                            <div className="p-2 border-b border-gray-100">
                                <div className="relative">
                                    <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        autoFocus
                                        className="w-full pl-7 pr-2 py-1 text-sm outline-none bg-gray-50"
                                        placeholder="Search..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                        onClick={e => e.stopPropagation()}
                                    />
                                </div>
                            </div>
                        )}
                        <div className="overflow-y-auto flex-1">
                            {filteredOptions.length === 0 && <div className="p-3 text-center text-gray-400 text-sm">No results</div>}
                            {filteredOptions.map(opt => {
                                const isSelected = field === 'owners'
                                    ? (value as string[])?.includes(opt.id)
                                    : value === opt.id;

                                return (
                                    <button
                                        key={opt.id}
                                        onClick={() => {
                                            if (field === 'owners') {
                                                setValue(isSelected
                                                    ? (value as string[]).filter(id => id !== opt.id)
                                                    : [...(value as string[] || []), opt.id]
                                                );
                                            } else {
                                                setValue(opt.id);
                                                setIsDropdownOpen(false);
                                            }
                                        }}
                                        className={clsx(
                                            "w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center justify-between",
                                            isSelected ? "text-gray-900 bg-gray-50 font-medium" : "text-gray-600"
                                        )}
                                    >
                                        {opt.label}
                                        {isSelected && <Check size={14} />}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 flex justify-between items-center">
                    <button onClick={onClose} className="text-sm font-medium text-gray-900 hover:underline underline-offset-4">
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="px-6 py-2 bg-[#dcf805] hover:bg-[#c9e205] text-[#1A1919] font-medium text-sm transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditFieldModal;
