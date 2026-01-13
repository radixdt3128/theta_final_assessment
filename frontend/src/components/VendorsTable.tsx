import React, { useEffect, useState, useRef } from 'react';
import api from '../api';
import type { Vendor, VendorPaginatedResponse } from '../types';
import VendorRow from './VendorRow';
import { Search, ArrowDown, ArrowUp, Download, ArrowLeft, ArrowRight, ChevronDown, Table, GalleryVerticalEnd, Plus, Lock, GripVertical } from 'lucide-react';
import NewVendorModal from './NewVendorModal';
import EditFieldModal from './EditFieldModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import clsx from 'clsx';

const VendorsTable: React.FC = () => {
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<string>('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
    const [groupBy, setGroupBy] = useState<{ field: 'DEPARTMENT', order: 'ASC' | 'DESC' } | null>(null);
    const [showGroupByMenu, setShowGroupByMenu] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
    const [isEditFieldModalOpen, setIsEditFieldModalOpen] = useState(false);
    const [editingField, setEditingField] = useState<'status' | 'owners' | 'department' | 'description' | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deletingVendor, setDeletingVendor] = useState<Vendor | null>(null);
    const [openMenuVendorId, setOpenMenuVendorId] = useState<number | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [showSelectMenu, setShowSelectMenu] = useState(false);

    // Pagination State
    const [page, setPage] = useState(1);
    const [limit] = useState(50);
    const [total, setTotal] = useState(0);

    const ALL_COLUMNS = [
        { id: 'vendor_name', label: 'Vendor', locked: true },
        { id: 'owners', label: 'Owners' },
        { id: 'spend_365_days', label: '365-day spend' },
        { id: 'spend_30_days', label: '30-day spend' },
        { id: 'description', label: 'Description' },
        { id: 'department', label: 'Department' },
        { id: 'external_id', label: 'External ID' },
        { id: 'accounting_id', label: 'Accounting ID' },
        { id: 'contract', label: 'Contract' },
        { id: 'location', label: 'Vendor owner location' },
        { id: 'created_at', label: 'Creation date' },
        { id: 'payment_type', label: 'Payment type' },
        { id: 'status', label: 'Vendor status' },
        { id: 'contact', label: 'Default contact' },
        { id: 'tax_details', label: 'Tax details' },
        { id: 'tax_verification', label: 'Tax verification' },
        { id: 'is_1099_eligible_2025', label: '1099 vendor (2026)' },
        { id: 'is_1099_eligible_2024', label: '1099 vendor (2025)' },
    ];

    const DEFAULT_VISIBLE_COLUMNS = new Set(['vendor_name', 'owners', 'spend_365_days', 'spend_30_days', 'description', 'department', 'status']);

    const [visibleColumns, setVisibleColumns] = useState<Set<string>>(DEFAULT_VISIBLE_COLUMNS);
    const [showColumnMenu, setShowColumnMenu] = useState(false);
    const [columnSearch, setColumnSearch] = useState('');

    const groupByRef = useRef<HTMLDivElement>(null);
    const selectMenuRef = useRef<HTMLDivElement>(null);
    const columnMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (groupByRef.current && !groupByRef.current.contains(event.target as Node)) {
                setShowGroupByMenu(false);
            }
            if (selectMenuRef.current && !selectMenuRef.current.contains(event.target as Node)) {
                setShowSelectMenu(false);
            }
            if (columnMenuRef.current && !columnMenuRef.current.contains(event.target as Node)) {
                setShowColumnMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchVendors = async () => {
        setLoading(true);
        try {
            const params: any = {
                limit,
                skip: (page - 1) * limit
            };
            if (searchTerm) params.search = searchTerm;
            if (sortBy) {
                params.sort_by = sortBy;
                params.sort_order = sortOrder;
            }
            if (groupBy) {
                params.group_by = JSON.stringify([{ group_by: groupBy.field, sort_order: groupBy.order }]);
            }

            const response = await api.get<VendorPaginatedResponse>('/vendors', { params });
            setVendors(response.data.items);
            setTotal(response.data.total);
        } catch (error) {
            console.error("Failed to fetch vendors", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setPage(1); // Reset to page 1 on search/sort/group change
            fetchVendors();
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [searchTerm, sortBy, sortOrder, groupBy]);

    useEffect(() => {
        fetchVendors();
    }, [page, limit]);

    const handleSort = (key: string) => {
        if (sortBy === key) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(key);
            setSortOrder('asc');
        }
    };

    const handleCreateSuccess = () => {
        fetchVendors();
        setIsModalOpen(false);
        setEditingVendor(null);
    };

    const handleEdit = (vendor: Vendor) => {
        setEditingVendor(vendor);
        setIsModalOpen(true);
    };

    const toggleSelect = (id: number) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const handleNextPage = () => {
        if (page * limit < total) {
            setPage(page + 1);
        }
    };

    const handlePrevPage = () => {
        if (page > 1) {
            setPage(page - 1);
        }
    };

    const handleEditField = (vendor: Vendor, field: 'status' | 'owners' | 'department' | 'description' | null) => {
        setEditingVendor(vendor);
        setEditingField(field);
        setIsEditFieldModalOpen(true);
    };

    const handleDeleteRequest = (vendor: Vendor) => {
        setDeletingVendor(vendor);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!deletingVendor) return;
        try {
            await api.delete(`/vendors/${deletingVendor.id}`);
            setIsDeleteModalOpen(false);
            setDeletingVendor(null);
            fetchVendors(); // Refresh the list
        } catch (error) {
            console.error("Failed to delete vendor", error);
        }
    };

    const toggleSelectAll = () => {
        const allOnPageSelected = vendors.every(v => selectedIds.has(v.id)) && vendors.length > 0;
        const newSelected = new Set(selectedIds);
        if (allOnPageSelected) {
            vendors.forEach(v => newSelected.delete(v.id));
        } else {
            vendors.forEach(v => newSelected.add(v.id));
        }
        setSelectedIds(newSelected);
    };

    const toggleGroupSelection = (departmentName: string | null) => {
        const groupVendors = vendors.filter(v => (v.department?.name || null) === departmentName);
        const groupIds = groupVendors.map(v => v.id);
        const allSelected = groupIds.every(id => selectedIds.has(id));

        const newSelected = new Set(selectedIds);
        if (allSelected) {
            groupIds.forEach(id => newSelected.delete(id));
        } else {
            groupIds.forEach(id => newSelected.add(id));
        }
        setSelectedIds(newSelected);
    };

    const handleSelectCurrentPage = () => {
        const newSelected = new Set(selectedIds);
        vendors.forEach(v => newSelected.add(v.id));
        setSelectedIds(newSelected);
        setShowSelectMenu(false);
    };

    const handleSelectAll = async () => {
        // Since we can't easily fetch all IDs without a specific endpoint, 
        // we'll at least select everything currently loaded.
        // In a real app, this would set an "allSelected" flag or fetch all IDs.
        const newSelected = new Set(selectedIds);
        vendors.forEach(v => newSelected.add(v.id));
        setSelectedIds(newSelected);
        setShowSelectMenu(false);
    };

    const clearSelection = () => {
        setSelectedIds(new Set());
    };

    const toggleColumn = (columnId: string) => {
        if (columnId === 'vendor_name') return; // Locked
        const newVisible = new Set(visibleColumns);
        if (newVisible.has(columnId)) {
            newVisible.delete(columnId);
        } else {
            newVisible.add(columnId);
        }
        setVisibleColumns(newVisible);
    };

    const handleSelectAllColumns = () => {
        setVisibleColumns(new Set(ALL_COLUMNS.map(c => c.id)));
    };

    const handleResetColumns = () => {
        setVisibleColumns(DEFAULT_VISIBLE_COLUMNS);
    };

    const handleExport = async () => {
        try {
            const response = await api.get('/vendors/export', {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'vendors_export.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error exporting vendors:', error);
            alert('Failed to export vendors. Please try again.');
        }
    };

    return (
        <div className="flex flex-col h-screen bg-white text-gray-900 overflow-hidden">
            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-auto">
                {/* Horizontally Sticky Toolbar */}
                <div className="sticky left-0 w-full z-40">
                    {/* Header Section (Can scroll away) */}
                    <div className="pl-[56px] pr-6 pt-6 bg-white">
                        <div className="flex justify-between items-center mb-6">
                            <h1 className="text-3xl font-medium text-gray-900 tracking-tight">Vendors</h1>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="flex items-center gap-2 bg-[#E4F222] hover:underline text-[#1A1919] border border-[#D2CECB] px-4 py-2 font-medium text-sm transition-colors cursor-pointer"
                                    title="Create a new vendor"
                                >
                                    New vendor
                                </button>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-6 border-b border-gray-100 text-sm font-medium text-gray-500">
                            <span className="text-black border-b-2 border-black pb-2 px-1 cursor-pointer" title="View all vendors overview">Overview</span>
                            <span className="hover:text-gray-800 cursor-pointer px-1" title="Vendor requests">Requests <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-xs">2</span></span>
                            <span className="hover:text-gray-800 cursor-pointer px-1" title="Vendors needing review">Needs review <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-xs">0</span></span>
                            <span className="hover:text-gray-800 cursor-pointer px-1" title="Vendor renewals">Renewals </span>
                            <span className="hover:text-gray-800 cursor-pointer px-1" title="Potential duplicate vendors">Duplicates <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-xs">2</span></span>
                            <span className="hover:text-gray-800 cursor-pointer px-1" title="Switch vendor cards">Switch cards </span>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="pl-[56px] pr-6 p-4 bg-[#f9f9f8]">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="relative flex items-center">
                                    <Search className="absolute left-3 text-gray-400" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Search or filter..."
                                        className="bg-white pl-9 pr-4 py-1.5 w-64 text-sm border border-gray-200 rounded-full shadow-sm focus:outline-none focus:ring-1 focus:ring-gray-300 placeholder-gray-400"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2 items-center">
                                <div className="relative" ref={groupByRef}>
                                    <button
                                        onClick={() => setShowGroupByMenu(!showGroupByMenu)}
                                        className={clsx(
                                            "flex items-center justify-center transition-colors border cursor-pointer",
                                            groupBy
                                                ? "bg-[#f3f1f1] border-transparent rounded-full px-3 py-1.5 text-xs font-medium text-[#1A1919] gap-2 hover:bg-gray-200"
                                                : "w-8 h-8 rounded-full bg-white border-gray-200 text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                                        )}
                                        title={groupBy ? "Change grouping" : "Group by"}
                                    >
                                        <GalleryVerticalEnd size={groupBy ? 14 : 16} strokeWidth={1.5} />
                                        {groupBy && <span>Department</span>}
                                    </button>

                                    {showGroupByMenu && (
                                        <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-gray-200 shadow-xl z-50 animate-in fade-in slide-in-from-top-2">
                                            <div className="px-4 py-3 text-xs font-300 text-gray-500 border-b border-gray-100">Group by</div>
                                            <div className="py-1">
                                                <button
                                                    className="w-full text-left px-4 py-2 hover:bg-gray-50 flex justify-between items-center group cursor-pointer"
                                                    onClick={() => {
                                                        if (groupBy?.field === 'DEPARTMENT') setGroupBy({ field: 'DEPARTMENT', order: groupBy.order === 'ASC' ? 'DESC' : 'ASC' });
                                                        else setGroupBy({ field: 'DEPARTMENT', order: 'ASC' });
                                                        setShowGroupByMenu(false);
                                                    }}
                                                >
                                                    <span className="font-300 text-sm text-gray-900">Department</span>
                                                    {groupBy?.field === 'DEPARTMENT' && groupBy?.order === 'DESC' ? <ArrowDown size={14} className="text-gray-900" /> : <ArrowUp size={14} className="text-gray-900" />}
                                                </button>
                                            </div>
                                            <div className="border-t border-gray-100 p-2 flex justify-end">
                                                <button className="text-gray-900 font-300 text-xs underline px-2 py-1 cursor-pointer" onClick={() => { setGroupBy(null); setShowGroupByMenu(false); }}>Reset</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="relative" ref={columnMenuRef}>
                                    <button onClick={() => setShowColumnMenu(!showColumnMenu)} className="flex items-center justify-center w-8 h-8 bg-white border border-gray-200 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer" title="Customize columns">
                                        <Table size={16} strokeWidth={1.5} />
                                    </button>
                                    {showColumnMenu && (
                                        <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 shadow-2xl z-[60] flex flex-col max-h-[500px] animate-in fade-in slide-in-from-top-2">
                                            <div className="p-3 border-b border-gray-100 flex items-center gap-2">
                                                <Search size={14} className="text-gray-400" />
                                                <input type="text" placeholder="Search columns" className="text-sm outline-none w-full placeholder:font-300" value={columnSearch} onChange={(e) => setColumnSearch(e.target.value)} />
                                            </div>
                                            <div className="flex-1 overflow-y-auto py-1 custom-scrollbar">
                                                {ALL_COLUMNS.filter(c => c.label.toLowerCase().includes(columnSearch.toLowerCase())).map(column => (
                                                    <div key={column.id} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 group/item cursor-pointer" onClick={() => !column.locked && toggleColumn(column.id)}>
                                                        <div className="flex items-center gap-3 justify-between w-full">
                                                            <div className='flex items-center gap-3'>
                                                                <input type="checkbox" className="rounded border-gray-300 cursor-pointer" checked={visibleColumns.has(column.id)} disabled={column.locked} readOnly />
                                                                <span className={clsx("text-sm transition-colors", visibleColumns.has(column.id) ? "text-gray-900" : "text-gray-400")}>{column.label}</span>
                                                            </div>
                                                            <GripVertical size={14} className="text-gray-300 transition-opacity" />
                                                        </div>
                                                        {column.locked && <span><Lock size={12} className="ml-auto text-gray-400" /></span>}
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="p-3 border-t border-gray-100 flex justify-between bg-white rounded-b-lg">
                                                <button className="text-xs text-gray-900 hover:bg-gray-100 px-3 py-1.5 rounded-md transition-colors cursor-pointer" onClick={handleResetColumns}>Reset to default</button>
                                                <button className="text-xs text-gray-900 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-md transition-colors font-medium border border-gray-200 cursor-pointer" onClick={handleSelectAllColumns}>Select all</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <button onClick={handleExport} className="flex items-center justify-center w-8 h-8 bg-white border border-gray-200 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer" title="Export vendors to CSV">
                                    <Download size={16} strokeWidth={1.5} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content (Table) */}
                <div className="flex flex-col min-w-fit">
                    {/* Table (With vertical sticky header) */}
                    <div className="border-t border-gray-200 bg-white">
                        <table className="min-w-[2400px] table-fixed text-left border-separate border-spacing-0">
                            <thead className="sticky-header">
                                <tr className="border-b border-gray-200">
                                    <th className="px-4 py-2 border-b border-gray-200 border-r sticky-col-checkbox w-10 min-w-[40px]">
                                        <input type="checkbox" className="rounded border-gray-300 cursor-pointer" checked={selectedIds.size > 0 && vendors.length > 0 && vendors.every(v => selectedIds.has(v.id))} onChange={toggleSelectAll} />
                                    </th>
                                    <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 w-[200px] min-w-[200px] sticky-col-vendor" onClick={() => handleSort('vendor_name')}>
                                        <div className="flex items-center gap-1 cursor-pointer hover:text-gray-700">Vendor {sortBy === 'vendor_name' && (sortOrder === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}</div>
                                    </th>

                                    {visibleColumns.has('owners') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light cursor-pointer hover:bg-gray-100 border-b border-r border-gray-200 w-[140px] min-w-[140px] whitespace-nowrap sticky top-0 z-30 bg-white" onClick={() => handleSort('owners')}>
                                            <div className="flex items-center gap-1">
                                                Owners
                                                {sortBy === 'owners' && (sortOrder === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                                            </div>
                                        </th>
                                    )}


                                    {visibleColumns.has('spend_365_days') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light cursor-pointer hover:bg-gray-100 border-b border-r border-gray-200 w-[140px] min-w-[140px] whitespace-nowrap text-right sticky top-0 z-30 bg-white" onClick={() => handleSort('spend_365_days')}>
                                            <div className="flex items-center justify-end gap-1">
                                                365-day spend
                                                {sortBy === 'spend_365_days' && (sortOrder === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                                            </div>
                                        </th>
                                    )}

                                    {visibleColumns.has('spend_30_days') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light cursor-pointer hover:bg-gray-100 border-b border-r border-gray-200 w-[140px] min-w-[140px] whitespace-nowrap text-right sticky top-0 z-30 bg-white" onClick={() => handleSort('spend_30_days')}>
                                            <div className="flex items-center justify-end gap-1">
                                                30-day spend
                                                {sortBy === 'spend_30_days' && (sortOrder === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                                            </div>
                                        </th>
                                    )}

                                    {visibleColumns.has('description') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light cursor-pointer hover:bg-gray-100 border-b border-r border-gray-200 w-[200px] min-w-[200px] whitespace-nowrap sticky top-0 z-30 bg-white" onClick={() => handleSort('description')}>
                                            <div className="flex items-center gap-1">
                                                Description
                                                {sortBy === 'description' && (sortOrder === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                                            </div>
                                        </th>
                                    )}

                                    {visibleColumns.has('department') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light cursor-pointer hover:bg-gray-100 border-b border-r border-gray-200 w-[150px] min-w-[150px] whitespace-nowrap sticky top-0 z-30 bg-white" onClick={() => handleSort('department')}>
                                            <div className="flex items-center gap-1">
                                                Department
                                                {sortBy === 'department' && (sortOrder === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                                            </div>
                                        </th>
                                    )}

                                    {visibleColumns.has('external_id') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[120px] min-w-[120px] whitespace-nowrap">External ID</th>
                                    )}
                                    {visibleColumns.has('accounting_id') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[120px] min-w-[120px] whitespace-nowrap">Accounting ID</th>
                                    )}
                                    {visibleColumns.has('contract') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[100px] min-w-[100px] whitespace-nowrap text-center">Contract</th>
                                    )}
                                    {visibleColumns.has('location') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[140px] min-w-[140px] whitespace-nowrap text-center">Vendor owner location</th>
                                    )}
                                    {visibleColumns.has('created_at') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[140px] min-w-[140px] whitespace-nowrap text-center">Creation date</th>
                                    )}
                                    {visibleColumns.has('payment_type') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[120px] min-w-[120px] whitespace-nowrap text-center">Payment type</th>
                                    )}
                                    {visibleColumns.has('status') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[120px] min-w-[120px] whitespace-nowrap text-center">Vendor status</th>
                                    )}
                                    {visibleColumns.has('contact') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[160px] min-w-[160px] whitespace-nowrap text-center">Default contact</th>
                                    )}
                                    {visibleColumns.has('tax_details') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[120px] min-w-[120px] whitespace-nowrap text-center">Tax details</th>
                                    )}
                                    {visibleColumns.has('tax_verification') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[140px] min-w-[140px] whitespace-nowrap text-center">Tax verification</th>
                                    )}
                                    {visibleColumns.has('is_1099_eligible_2025') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[100px] min-w-[100px] whitespace-nowrap text-center">1099 vendor (2026)</th>
                                    )}
                                    {visibleColumns.has('is_1099_eligible_2024') && (
                                        <th className="px-4 py-2 text-xs text-gray-500 font-light border-b border-r border-gray-200 sticky top-0 z-30 bg-white w-[100px] min-w-[100px] whitespace-nowrap text-center">1099 vendor (2025)</th>
                                    )}
                                    <th className="px-4 py-2 border-b border-gray-200 w-[40px] min-w-[40px] sticky-col-actions"></th>
                                </tr>
                            </thead>
                            <tbody className={clsx("divide-y divide-gray-100 bg-white transition-all duration-300", loading && "blur-sm opacity-60 pointer-events-none")}>
                                {vendors.length === 0 && !loading && (
                                    <tr><td colSpan={visibleColumns.size + 3} className="px-4 py-10 text-center text-gray-500">No vendors found.</td></tr>
                                )}
                                {!loading && vendors.reduce((acc: React.ReactNode[], vendor, index) => {
                                    const prevVendor = index > 0 ? vendors[index - 1] : null;
                                    const currentDeptName = vendor.department?.name || null;
                                    const showGroupHeader = groupBy?.field === 'DEPARTMENT' && (
                                        !prevVendor || prevVendor.department?.name !== currentDeptName
                                    );

                                    if (showGroupHeader) {
                                        const groupVendors = vendors.filter(v => (v.department?.name || null) === currentDeptName);
                                        const allInGroupSelected = groupVendors.every(v => selectedIds.has(v.id)) && groupVendors.length > 0;

                                        acc.push(
                                            <tr key={`group-${currentDeptName || 'none'}`} className="bg-gray-50/50">
                                                <td className="w-10 px-4 py-2 sticky left-0 top-10 z-40 bg-gray-50 border-b border-r border-gray-200">
                                                    <input
                                                        type="checkbox"
                                                        className="rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer"
                                                        checked={allInGroupSelected}
                                                        onChange={() => toggleGroupSelection(currentDeptName)}
                                                    />
                                                </td>
                                                <td colSpan={visibleColumns.size + 2} className="px-4 py-2 text-sm font-semibold text-gray-900 border-b border-gray-200 sticky left-10 top-10 z-30 bg-gray-50">
                                                    <div className="sticky left-10 w-fit whitespace-nowrap">
                                                        {currentDeptName || "No Department"}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    }

                                    acc.push(
                                        <VendorRow
                                            key={vendor.id}
                                            vendor={vendor}
                                            isSelected={selectedIds.has(vendor.id)}
                                            onToggleSelect={() => toggleSelect(vendor.id)}
                                            visibleColumns={visibleColumns}
                                            onEdit={handleEdit}
                                            onEditField={handleEditField}
                                            onDeleteRequest={handleDeleteRequest}
                                            isMenuOpen={openMenuVendorId === vendor.id}
                                            onMenuToggle={(isOpen) => setOpenMenuVendorId(isOpen ? vendor.id : null)}
                                            className={openMenuVendorId === vendor.id ? "relative z-50" : ""}
                                        />
                                    );
                                    return acc;
                                }, [])}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Pagination / Footer (Fixed at bottom) */}
            <div className="shrink-0 sticky-page-footer">
                {selectedIds.size > 0 ? (
                    <div className="bg-[#e2e1df] px-6 py-3 flex items-center gap-4 border-t border-[#d1cfcd] animate-in slide-in-from-bottom-2">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={clearSelection}
                                className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors shadow-sm"
                            >
                                <Plus size={14} className="rotate-45" />
                            </button>
                            <div className="flex items-center gap-1.5 cursor-pointer group">
                                <span className="text-sm font-semibold text-gray-900 border-b border-gray-900 leading-tight">
                                    {selectedIds.size} {selectedIds.size === 1 ? 'vendor' : 'vendors'} selected
                                </span>
                                <ChevronDown size={14} className="text-gray-500 group-hover:text-gray-700" />
                            </div>
                        </div>

                        <div className="flex-1"></div>

                        <button className="flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 px-5 py-2 font-400 text-sm rounded shadow-sm transition-colors group cursor-pointer" title="Request more information from this vendor">
                            Request information
                            <ArrowRight size={16} className="text-gray-900 group-hover:text-gray-900" />
                        </button>
                    </div>
                ) : (
                    <div className="bg-white border-t border-gray-200 px-6 py-4 flex justify-between items-center text-sm text-gray-500">
                        <div className="relative" ref={selectMenuRef}>
                            <button
                                className="flex items-center gap-2 hover:bg-gray-100 p-2 rounded-md transition-colors"
                                onClick={() => setShowSelectMenu(!showSelectMenu)}
                            >
                                <span className="text-gray-900 font-medium truncate">Select</span>
                                <ChevronDown size={14} className={`transition-transform ${showSelectMenu ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Select Menu Dropdown */}
                            {showSelectMenu && (
                                <div className="absolute left-0 bottom-full mb-2 w-56 bg-white border border-gray-200 shadow-xl py-1 z-50 animate-in fade-in slide-in-from-bottom-2">
                                    <div className="px-3 py-2 text-xs text-gray-400 border-b border-gray-100 mb-1">Select all in...</div>
                                    <button
                                        className="w-full text-left px-4 py-2 hover:bg-gray-50 flex justify-between items-center group"
                                        onClick={handleSelectCurrentPage}
                                    >
                                        <span className="text-gray-700 font-medium group-hover:text-gray-900">Current page</span>
                                        <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-xs">{vendors.length}</span>
                                    </button>
                                    <button
                                        className="w-full text-left px-4 py-2 hover:bg-gray-50 flex justify-between items-center group"
                                        onClick={handleSelectAll}
                                    >
                                        <span className="text-gray-700 font-medium group-hover:text-gray-900">All pages</span>
                                        <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-xs">{total}</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            {total === 0 ? '' : `${(page - 1) * limit + 1}-${Math.min(page * limit, total)} of ${total} matching vendors`}
                            <div className="flex gap-1">
                                {page > 1 && <button
                                    onClick={handlePrevPage}
                                    disabled={page === 1}
                                    className="p-1.5 hover:bg-gray-100 rounded-md disabled:opacity-30 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 transition-all text-gray-600 cursor-pointer"
                                    title="Previous page"
                                >
                                    <ArrowLeft size={16} strokeWidth={2.5} />
                                </button>}
                                {page * limit < total && <button
                                    onClick={handleNextPage}
                                    disabled={page * limit >= total}
                                    className="p-1.5 hover:bg-gray-100 rounded-md disabled:opacity-30 disabled:cursor-not-allowed border border-transparent hover:border-gray-200 transition-all text-gray-600 cursor-pointer"
                                    title="Next page"
                                >
                                    <ArrowRight size={16} strokeWidth={2.5} />
                                </button>}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <NewVendorModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setEditingVendor(null);
                }}
                onSuccess={handleCreateSuccess}
                initialVendor={editingVendor}
            />

            <EditFieldModal
                isOpen={isEditFieldModalOpen}
                onClose={() => {
                    setIsEditFieldModalOpen(false);
                    setEditingVendor(null);
                    setEditingField(null);
                }}
                onSuccess={() => {
                    fetchVendors(); // Refresh list
                }}
                vendor={editingVendor}
                field={editingField}
            />

            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setDeletingVendor(null);
                }}
                onConfirm={handleConfirmDelete}
                vendorName={deletingVendor?.vendor_name || ''}
            />
        </div>
    );
};

export default VendorsTable;
