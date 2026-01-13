import React, { useState, useEffect, useMemo } from 'react';
import api from '../api';
import { X, ArrowLeft, ArrowRight, ChevronsUpDown, Building2, Users, Search, Plus, Settings, Mail, StickyNote, FileText, Lock, Check, Edit, Ban } from 'lucide-react';
import type { Vendor } from '../types';
import clsx from 'clsx';
import { Country, State } from 'country-state-city';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

interface NewVendorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    initialVendor?: Vendor | null;
}

// --- Helper Components ---

const FormField: React.FC<{ label: string; icon?: React.ReactNode; children: React.ReactNode; noChevron?: boolean; hasError?: boolean }> = ({ label, icon, children, noChevron, hasError }) => (
    <div className={clsx("flex flex-col gap-1.5 px-3 py-2 border transition-all relative group bg-white", hasError ? "border-red-500" : "border-gray-200 focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900")}>
        <span className={clsx("text-[10px] tracking-wider", hasError ? "text-red-500" : "text-gray-400")}>{label}</span>
        <div className="flex items-center gap-2 min-h-[22px]">
            {children}
            {!icon && !noChevron && <ChevronsUpDown size={14} className="text-gray-300 ml-auto group-focus-within:text-gray-900" />}
            {icon && <div className="text-gray-400 ml-auto group-focus-within:text-gray-900">{icon}</div>}
        </div>
    </div>
);

const FormFieldDropdown: React.FC<{ label: string; id: string; children: React.ReactNode; hasError?: boolean }> = ({ label, children, hasError }) => (
    <div className={clsx("flex flex-col gap-1.5 px-3 py-2 border transition-all relative bg-white", hasError ? "border-red-500" : "border-gray-200 focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900")}>
        <span className={clsx("text-[10px] tracking-wider", hasError ? "text-red-500" : "text-gray-40")}>{label}</span>
        {children}
    </div>
);

// --- Dropdown Components ---

interface SearchableDropdownProps {
    id: string;
    options: { id: string; label: string; flag?: string; image?: string; initials?: string }[];
    value: string | string[];
    onChange: (val: string | string[]) => void;
    placeholder?: string;
    icon?: React.ReactNode;
    multiSelect?: boolean;
    openDropdownId: string | null;
    setOpenDropdownId: (id: string | null) => void;
    hasError?: boolean;
}

const SearchableDropdown: React.FC<SearchableDropdownProps> = ({ id, options, value, onChange, placeholder, icon, multiSelect, openDropdownId, setOpenDropdownId, hasError }) => {
    const [search, setSearch] = useState('');
    const isOpen = openDropdownId === id;
    const filtered = options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()));

    const selectedItems = useMemo(() => {
        if (multiSelect && Array.isArray(value)) {
            return value.map(id => options.find(o => o.id === id)).filter(Boolean) as any[];
        }
        return options.find(o => o.id === value);
    }, [value, options, multiSelect]);

    return (
        <div className="relative w-full">
            <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setOpenDropdownId(isOpen ? null : id); }}
                className="w-full flex items-center justify-between text-sm py-0.5 outline-none text-left"
            >
                <div className="flex items-center gap-2 overflow-hidden truncate">
                    {selectedItems && (!multiSelect || (Array.isArray(selectedItems) && selectedItems.length > 0)) ? (
                        multiSelect && Array.isArray(selectedItems) ? (
                            <div className="flex flex-wrap gap-1.5 max-w-full">
                                {selectedItems.map(item => (
                                    <span key={item.id} className="bg-[#f0f0f0] px-2 py-0.5 text-[11px] font-medium text-gray-700 whitespace-nowrap flex items-center gap-1 border border-gray-200">
                                        {item.label}
                                        <X
                                            size={10}
                                            className="hover:text-gray-900 cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onChange((value as string[]).filter(vId => vId !== item.id));
                                            }}
                                        />
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 truncate">
                                {(selectedItems as any).flag && <span className="text-base">{(selectedItems as any).flag}</span>}
                                <span className="text-gray-900 truncate">{(selectedItems as any).label}</span>
                            </div>
                        )
                    ) : (
                        <span className={clsx("truncate", hasError ? "text-red-400" : "text-gray-400")}>{placeholder || 'Select'}</span>
                    )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    {icon && <div className="text-gray-400">{icon}</div>}
                    <ChevronsUpDown size={14} className={clsx("text-gray-400 transition-transform", isOpen && "rotate-180")} />
                </div>
            </button>

            {isOpen && (
                <div
                    className="absolute -left-[13px] top-full mt-2 bg-white border border-gray-100 z-[60] w-[calc(100%+26px)] shadow-xl max-h-[300px] flex flex-col animate-in fade-in slide-in-from-top-1 rounded-lg overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-2 border-b border-gray-50 relative">
                        <Search size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            autoFocus
                            className="w-full pl-4 pr-3 py-1.5 text-sm outline-none  transition-all font-lg"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="overflow-y-auto custom-scrollbar p-1">
                        {filtered.length === 0 && <div className="p-4 text-center text-gray-400 text-xs">No results found</div>}
                        {filtered.map(o => {
                            const isSelected = Array.isArray(value) ? value.includes(o.id) : value === o.id;
                            return (
                                <button
                                    key={o.id}
                                    type="button"
                                    onClick={() => {
                                        if (multiSelect) {
                                            const current = Array.isArray(value) ? value : [];
                                            const next = isSelected ? current.filter(id => id !== o.id) : [...current, o.id];
                                            onChange(next);
                                        } else {
                                            onChange(o.id);
                                            setOpenDropdownId(null);
                                        }
                                    }}
                                    className={clsx(
                                        "w-full px-4 py-2 text-left text-sm transition-colors flex items-center gap-3",
                                        isSelected ? "bg-gray-50 text-gray-900" : "text-gray-600 hover:bg-gray-50"
                                    )}
                                >
                                    {multiSelect ? (
                                        <div className={clsx(
                                            "w-4 h-4 border flex items-center justify-center transition-colors",
                                            isSelected ? "bg-gray-900 border-gray-900" : "bg-white border-gray-300"
                                        )}>
                                            {isSelected && <Check size={10} className="text-white" />}
                                        </div>
                                    ) : null}

                                    {o.image ? (
                                        <img src={o.image} alt="" className="w-6 h-6 rounded-full border border-gray-100" />
                                    ) : o.initials ? (
                                        <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] text-gray-500 border border-gray-200">
                                            {o.initials}
                                        </div>
                                    ) : o.flag ? (
                                        <span className="text-base">{o.flag}</span>
                                    ) : null}

                                    <span className="flex-1 truncate">{o.label}</span>
                                    {!multiSelect && isSelected && <Check size={14} className="text-gray-900" />}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

interface RichDropdownProps {
    id: string;
    options: { id: string; label: string; description?: string; icon?: React.ReactNode }[];
    value: string;
    onChange: (val: string) => void;
    openDropdownId: string | null;
    setOpenDropdownId: (id: string | null) => void;
    hasError?: boolean;
}

const RichDropdown: React.FC<RichDropdownProps> = ({ id, options, value, onChange, openDropdownId, setOpenDropdownId, hasError }) => {
    const isOpen = openDropdownId === id;
    const selected = options.find(o => o.id === value);

    return (
        <div className="relative w-full">
            <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setOpenDropdownId(isOpen ? null : id); }}
                className="w-full flex items-center justify-between text-sm py-0.5 outline-none text-left"
            >
                <div className="flex items-center gap-2 truncate">
                    <span className={clsx("font-medium truncate", selected ? "text-gray-900" : (hasError ? "text-red-400" : "text-gray-900"))}>{selected?.label || 'Select'}</span>
                </div>
                <ChevronsUpDown size={14} className={clsx("text-gray-400 transition-transform", isOpen && "rotate-180")} />
            </button>

            {isOpen && (
                <div
                    className="absolute -left-[13px] top-full mt-2 bg-white border border-gray-100 z-[60] w-[calc(100%+26px)] shadow-xl flex flex-col p-1 animate-in fade-in slide-in-from-top-1 rounded-lg"
                    onClick={(e) => e.stopPropagation()}
                >
                    {options.map(o => (
                        <button
                            key={o.id}
                            type="button"
                            onClick={() => {
                                onChange(o.id);
                                setOpenDropdownId(null);
                            }}
                            className={clsx(
                                "w-full px-4 py-3 text-left rounded-lg transition-colors flex items-start gap-3",
                                value === o.id ? "bg-gray-50" : "hover:bg-gray-50"
                            )}
                        >
                            <div className={clsx(
                                "mt-0.5 w-10 h-10 rounded-full flex items-center justify-center shrink-0 border border-gray-100",
                                o.label === 'Skip for now' ? 'text-red-600' : value === o.id ? "bg-white text-gray-900" : "bg-gray-50 text-gray-400"
                            )}>
                                {o.icon}
                            </div>
                            <div className="flex flex-col">
                                <span className={clsx("text-sm", o.label === 'Skip for now' ? "text-red-600" : value === o.id ? "text-gray-900" : "text-gray-700")}>{o.label}</span>
                                {o.description && <span className={o.label === 'Skip for now' ? "text-red-600 text-[11px] text-gray-400 font-medium leading-relaxed mt-0.5" : "text-[11px] text-gray-400 font-medium leading-relaxed mt-0.5"}>{o.description}</span>}
                            </div>
                            {value === o.id && <Check size={16} className="text-gray-900 ml-auto self-center" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};


const NewVendorModal: React.FC<NewVendorModalProps> = ({ isOpen, onClose, onSuccess, initialVendor }) => {
    const [step, setStep] = useState(1); // 1: Search, 2: Form, 3: Review
    const [activeTab, setActiveTab] = useState<'general' | 'accounting'>('general');
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [existingVendors, setExistingVendors] = useState<Vendor[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [formError, setFormError] = useState('');
    const [errors, setErrors] = useState<Record<string, boolean>>({});
    const [inviteToNetwork, setInviteToNetwork] = useState(true);
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
    const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);

    const handleScroll = (e: React.UIEvent<HTMLFormElement>) => {
        const scrollTop = e.currentTarget.scrollTop;
        setIsHeaderCollapsed(scrollTop > 100);
    };

    // Click outside listener
    useEffect(() => {
        const handleGlobalClick = () => setOpenDropdownId(null);
        if (openDropdownId) {
            window.addEventListener('click', handleGlobalClick);
        }
        return () => window.removeEventListener('click', handleGlobalClick);
    }, [openDropdownId]);

    // Geo State
    const allCountries = useMemo(() => Country.getAllCountries(), []);
    const [selectedCountryCode, setSelectedCountryCode] = useState('');
    const availableStates = useMemo(() => {
        return selectedCountryCode ? State.getStatesOfCountry(selectedCountryCode) : [];
    }, [selectedCountryCode]);

    // Form Data
    const [formData, setFormData] = useState<Partial<Vendor>>({
        vendor_name: '',
        country: 'United States of America',
        state: '',
        owner_ids: [],
        department_id: undefined,
        entity_id: undefined,
        external_id: '',
        contact_first_name: '',
        contact_last_name: '',
        contact_email: '',
        contact_phone: '',
        contact_type: '',
        contact_notes: '',
        payment_type: 'Request from the vendor',
        tax_details: 'Request from the vendor',
        status: 'active'
    });

    // Dropdown options
    const [options, setOptions] = useState<{
        departments: any[];
        entities: any[];
        owners: any[];
        vendors: any[];
        countries: string[];
        contactTypes: string[];
    }>({
        departments: [],
        entities: [],
        owners: [],
        vendors: [],
        countries: ["United States of America", "Canada", "United Kingdom", "Germany", "France"],
        contactTypes: ["Accounts Payable", "Accounts Receivable", "IT", "Procurement", "Sales", "Support", "Other"]
    });

    useEffect(() => {
        if (isOpen) {
            fetchOptions();
            if (initialVendor) {
                setFormData(initialVendor);
                const c = allCountries.find(count => count.name === initialVendor.country);
                if (c) setSelectedCountryCode(c.isoCode);
                setStep(2);
            } else {
                setStep(1);
                handleSearch('');
                setFormData({
                    vendor_name: '',
                    country: 'United States of America',
                    state: '',
                    payment_type: 'Request from the vendor',
                    tax_details: 'Request from the vendor',
                    status: 'active'
                });
                setSelectedCountryCode('US');
            }
        }
    }, [isOpen, initialVendor, allCountries]);

    const fetchOptions = async () => {
        try {
            const [depts, ents, owns, vends] = await Promise.all([
                api.get('/vendors/departments'),
                api.get('/vendors/entities'),
                api.get('/vendors/owners'),
                api.get('/vendors/?limit=1000')
            ]);
            setOptions(prev => ({
                ...prev,
                departments: depts.data,
                entities: ents.data,
                owners: owns.data,
                vendors: vends.data.items
            }));
        } catch (error) {
            console.error("Failed to fetch options", error);
        }
    };

    const handleSearch = async (val: string) => {
        setSearchTerm(val);
        setIsSearching(true);
        try {
            const res = await api.get(`/vendors/?search=${val}&limit=50`);
            setExistingVendors(res.data.items);
        } catch (error) {
            console.error("Search failed", error);
        } finally {
            setIsSearching(false);
        }
    };

    const selectVendor = (v: Vendor) => {
        setFormData(v);
        setStep(2);
        setOpenDropdownId(null);
    };

    const startNewVendor = () => {
        setFormData({
            vendor_name: searchTerm,
            country: 'United States of America',
            state: '',
            owner_ids: [],
            department_id: undefined,
            entity_id: undefined,
            external_id: '',
            contact_first_name: '',
            contact_last_name: '',
            contact_email: '',
            contact_phone: '',
            contact_type: '',
            contact_notes: '',
            payment_type: 'Request from the vendor',
            tax_details: 'Request from the vendor',
            status: 'active'
        });
        setStep(2);
        setOpenDropdownId(null);
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setFormError('');

        if (step === 2) {
            const newErrors: Record<string, boolean> = {};
            if (!formData.vendor_name) newErrors.vendor_name = true;
            if (!formData.country) newErrors.country = true;
            if (!formData.state) newErrors.state = true;
            if (!formData.owner_ids || formData.owner_ids.length === 0) newErrors.owner_ids = true;
            if (!formData.contact_email) newErrors.contact_email = true;

            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }
            setErrors({});

            setStep(3);
            return;
        }

        setLoading(true);
        try {
            if (formData.id) {
                await api.put(`/vendors/${formData.id}`, formData);
            } else {
                await api.post('/vendors', formData);
            }
            onSuccess();
        } catch (error: any) {
            console.error("Save failed", error);
            setFormError(error.response?.data?.detail || "An error occurred while saving.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-end bg-white/70 backdrop-blur-[6px] transition-all"
            onClick={() => setOpenDropdownId(null)}
        >
            <div
                className="h-full p-3 w-[720px] bg-white shadow-[0_0_50px_rgba(0,0,0,0.1)] flex flex-col animate-slide-in-right relative overflow-hidden"
            >
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 z-[70] p-2 hover:bg-gray-50 rounded-full text-gray-400 transition-colors"
                >
                    <X size={22} />
                </button>
                {/* Header */}


                {/* Body Content */}
                <div className="flex-1 flex flex-col min-h-0 bg-white">
                    {step === 1 ? (
                        <div className="flex flex-col h-full overflow-y-auto custom-scrollbar">
                            <div className="px-8 pt-8 pb-4">
                                <h2 className="text-4xl font-medium text-[#1A1919] tracking-tight truncate">New vendor</h2>
                            </div>
                            <div className="px-8 pb-8 flex flex-col h-full">
                                <h3 className="font-medium text-xl mb-4">Who would you like to add?</h3>
                                <div className="relative w-full">
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); setOpenDropdownId(openDropdownId === 'search' ? null : 'search'); }}
                                        className="w-full flex items-center justify-between pl-4 pr-4 py-4 border border-gray-200 focus:ring-1 focus:ring-gray-600 focus:border-gray-600 outline-none transition-all group relative bg-white"
                                    >
                                        <div className="flex items-center gap-2">
                                            <Search size={18} className="text-gray-400" />
                                            <span className={clsx("text-sm font-medium text-gray-700")}>
                                                {searchTerm || 'Search or create a new vendor'}
                                            </span>
                                        </div>
                                        <ChevronsUpDown size={18} className="text-gray-400" />
                                    </button>

                                    {openDropdownId === 'search' && (
                                        <div
                                            className="absolute left-0 right-0 top-full mt-2 border border-gray-100 bg-white overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 flex flex-col max-h-[440px] z-30 w-full"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div className="p-3 border-b border-gray-50 bg-white">
                                                <div className="relative">

                                                    <input
                                                        autoFocus
                                                        type="text"
                                                        className="w-full pl-9 pr-4 py-2.5 border-b border-gray-200 outline-none text-sm font-medium"
                                                        value={searchTerm}
                                                        onChange={(e) => handleSearch(e.target.value)}
                                                    />

                                                    <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                                </div>
                                            </div>
                                            <div className="flex-1 overflow-y-auto custom-scrollbar min-h-[100px]">
                                                {isSearching && (
                                                    <div className="px-4 py-8 text-center text-sm text-gray-500 font-medium">
                                                        Searching...
                                                    </div>
                                                )}
                                                {!isSearching && existingVendors.map(v => (
                                                    <button
                                                        key={v.id}
                                                        onClick={() => selectVendor(v)}
                                                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-left transition-colors border-b border-gray-50 last:border-0"
                                                    >
                                                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-600 border border-gray-200 shrink-0">
                                                            {v.vendor_name.charAt(0)}
                                                        </div>
                                                        <div className="flex flex-col overflow-hidden">
                                                            <span className="text-sm text-gray-900 truncate">{v.vendor_name}</span>
                                                            <span className="text-[11px] text-gray-400">Card or procurement vendor</span>
                                                        </div>
                                                    </button>
                                                ))}
                                                {existingVendors.length === 0 && !isSearching && searchTerm && (
                                                    <div className="px-4 py-8 text-center text-sm text-gray-500 italic font-medium">
                                                        No results for "{searchTerm}"
                                                    </div>
                                                )}
                                            </div>
                                            <button
                                                onClick={startNewVendor}
                                                className="bg-white flex items-center gap-3 px-4 py-1 hover:bg-gray-50 text-left transition-colors group shrink-0 border-t border-gray-100"
                                            >
                                                <div className="w-10 h-10 flex items-center justify-center text-gray-400 group-hover:text-gray-900 transition-colors ">
                                                    <Plus size={20} />
                                                </div>
                                                <span className="text-sm text-gray-900">
                                                    {searchTerm ? `Create "${searchTerm}"` : 'Create new vendor'}
                                                </span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : step === 2 ? (
                        <form id="vendor-form" onSubmit={handleSubmit} onScroll={handleScroll} className="flex-1 overflow-y-auto custom-scrollbar relative bg-white">
                            <div className={clsx("sticky top-0 z-30 bg-white transition-transform duration-300 ease-in-out", isHeaderCollapsed && "-translate-y-[110px]")}>
                                <div className="px-8 pt-8 pb-2 bg-white">
                                    <button type="button" onClick={() => setStep(step - 1)} className="flex items-center text-sm text-gray-700 hover:underline transition-colors mb-4 w-fit">
                                        <ArrowLeft size={14} /> Back
                                    </button>
                                    <h2 className="text-4xl font-medium text-[#1A1919] tracking-tight truncate">
                                        {(initialVendor || formData.id) ? 'Update vendor' : 'New vendor'}
                                    </h2>
                                </div>
                                <div className="bg-white w-full">
                                    <div className="px-8 flex gap-6 pt-2 pb-0">
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('general')}
                                            className={clsx(
                                                "pb-2 text-sm transition-all relative",
                                                activeTab === 'general' ? "text-gray-900 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-gray-900" : "text-gray-400 hover:text-gray-600"
                                            )}
                                        >
                                            <div className="flex items-center gap-2">
                                                <Settings size={16} /> General
                                            </div>
                                        </button>
                                    </div>
                                    <hr className="border-gray-100 mt-0" />
                                </div>
                            </div>
                            <div className="px-8 pb-8 pt-2 space-y-10">
                                <div className="mb-6">
                                    <FormFieldDropdown label="Accounting Vendor*" id="accounting_vendor" hasError={errors.vendor_name}>
                                        {initialVendor || formData.id ? (
                                            <div className="px-3 py-2 flex items-center justify-between bg-gray-50 text-gray-500 cursor-not-allowed">
                                                <span className="text-sm font-medium">{formData.vendor_name}</span>
                                                <Lock size={14} />
                                            </div>
                                        ) : (
                                            <SearchableDropdown
                                                id="accounting_vendor"
                                                options={[
                                                    ...(formData.vendor_name && !options.vendors.find((v: any) => v.vendor_name === formData.vendor_name) ? [{
                                                        id: formData.vendor_name,
                                                        label: formData.vendor_name,
                                                        initials: formData.vendor_name.charAt(0).toUpperCase()
                                                    }] : []),
                                                    ...options.vendors.map((v: any) => ({
                                                        id: v.vendor_name,
                                                        label: v.vendor_name,
                                                        initials: v.vendor_name.charAt(0).toUpperCase()
                                                    }))
                                                ]}
                                                value={formData.vendor_name || ''}
                                                onChange={val => setFormData({ ...formData, vendor_name: val as string })}
                                                placeholder="Select or search vendor"
                                                openDropdownId={openDropdownId}
                                                setOpenDropdownId={setOpenDropdownId}
                                                hasError={errors.vendor_name}
                                            />
                                        )}
                                    </FormFieldDropdown>
                                    {!initialVendor && (
                                        <p className="text-[10px] text-gray-400 mt-1.5 ml-1">Find or create a new vendor on Ramp, then map it to Accounting</p>
                                    )}
                                </div>

                                {activeTab === 'general' && (
                                    <>
                                        {(initialVendor || formData.id) && (
                                            <div className="bg-[#f0f9f0] border border-[#2e7d32]/20 p-5 flex gap-4">
                                                <div className="w-10 h-10 bg-[#2e7d32] flex items-center justify-center text-white shrink-0">
                                                    {formData.id ? <Edit size={20} /> : <Plus size={20} />}
                                                </div>
                                                <div>
                                                    <h4 className="text-sm text-[#1b5e20]">Creating a new vendor</h4>
                                                    <p className="text-[11px] text-[#2e7d32] mt-0.5 opacity-90 leading-relaxed">We will create a new vendor for you and link it to your existing card merchant</p>
                                                </div>
                                            </div>
                                        )}

                                        <section>
                                            <h3 className="text-lg text-[#1A1919] mb-4">Basic info</h3>
                                            <div className="space-y-4">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <FormFieldDropdown label="Country*" id="country" hasError={errors.country}>
                                                        <SearchableDropdown
                                                            id="country"
                                                            options={allCountries.map(c => ({ id: c.isoCode, label: c.name, flag: (c as any).flag }))}
                                                            value={selectedCountryCode}
                                                            onChange={val => {
                                                                setSelectedCountryCode(val as string);
                                                                const name = allCountries.find(c => c.isoCode === val)?.name || '';
                                                                setFormData({ ...formData, country: name, state: '' });
                                                            }}
                                                            placeholder="Search country"
                                                            openDropdownId={openDropdownId}
                                                            setOpenDropdownId={setOpenDropdownId}
                                                            hasError={errors.country}
                                                        />
                                                    </FormFieldDropdown>
                                                    <FormFieldDropdown label="State (required)" id="state" hasError={errors.state}>
                                                        <SearchableDropdown
                                                            id="state"
                                                            options={availableStates.map(s => ({ id: s.name, label: s.name }))}
                                                            value={formData.state || ''}
                                                            onChange={val => setFormData({ ...formData, state: val as string })}
                                                            placeholder="Search state"
                                                            openDropdownId={openDropdownId}
                                                            setOpenDropdownId={setOpenDropdownId}
                                                            hasError={errors.state}
                                                        />
                                                    </FormFieldDropdown>
                                                </div>

                                                <FormFieldDropdown label="Vendor owners*" id="owners" hasError={errors.owner_ids}>
                                                    <SearchableDropdown
                                                        id="owners"
                                                        options={options.owners.map(o => ({
                                                            id: o.id.toString(),
                                                            label: o.full_name,
                                                            image: o.avatar_url,
                                                            initials: o.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase()
                                                        }))}
                                                        value={formData.owner_ids?.map(id => id.toString()) || []}
                                                        onChange={val => setFormData({ ...formData, owner_ids: (val as string[]).map(Number) })}
                                                        icon={<Users size={14} />}
                                                        placeholder="Search owners"
                                                        multiSelect
                                                        openDropdownId={openDropdownId}
                                                        setOpenDropdownId={setOpenDropdownId}
                                                        hasError={errors.owner_ids}
                                                    />
                                                </FormFieldDropdown>

                                                <FormFieldDropdown label="Vendor department" id="dept">
                                                    <SearchableDropdown
                                                        id="dept"
                                                        options={options.departments.map(d => ({ id: d.id.toString(), label: d.name }))}
                                                        value={formData.department_id?.toString() || ''}
                                                        onChange={val => setFormData({ ...formData, department_id: Number(val) })}
                                                        icon={<Building2 size={14} />}
                                                        placeholder="Search department"
                                                        openDropdownId={openDropdownId}
                                                        setOpenDropdownId={setOpenDropdownId}
                                                    />
                                                </FormFieldDropdown>

                                                <FormFieldDropdown label="Default entity" id="entity">
                                                    <SearchableDropdown
                                                        id="entity"
                                                        options={options.entities.map(e => ({ id: e.id.toString(), label: e.name }))}
                                                        value={formData.entity_id?.toString() || ''}
                                                        onChange={val => setFormData({ ...formData, entity_id: Number(val) })}
                                                        icon={<Building2 size={14} />}
                                                        placeholder="Search entity"
                                                        openDropdownId={openDropdownId}
                                                        setOpenDropdownId={setOpenDropdownId}
                                                    />
                                                </FormFieldDropdown>

                                                <FormField label="External ID">
                                                    <input
                                                        className="w-full bg-transparent outline-none text-sm placeholder:text-gray-300"
                                                        placeholder="Enter ID"
                                                        value={formData.external_id || ''}
                                                        onChange={e => setFormData({ ...formData, external_id: e.target.value })}
                                                    />
                                                </FormField>
                                            </div>
                                        </section>

                                        <section>
                                            <h3 className="text-lg text-[#1A1919] mb-4">Vendor contact</h3>
                                            <div className="space-y-4">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <FormField label="First name" noChevron>
                                                        <input
                                                            className="w-full bg-transparent outline-none text-sm placeholder:text-gray-400"
                                                            value={formData.contact_first_name || ''}
                                                            onChange={e => setFormData({ ...formData, contact_first_name: e.target.value })}
                                                        />
                                                    </FormField>
                                                    <FormField label="Last name" noChevron>
                                                        <input
                                                            className="w-full bg-transparent outline-none text-sm placeholder:text-gray-300"
                                                            value={formData.contact_last_name || ''}
                                                            onChange={e => setFormData({ ...formData, contact_last_name: e.target.value })}
                                                        />
                                                    </FormField>
                                                </div>

                                                <FormField label="Email (required)" icon={<Mail size={14} />} noChevron hasError={errors.contact_email}>
                                                    <input
                                                        type="email"
                                                        id="contact_email"
                                                        className={clsx("w-full outline-none text-sm bg-transparent placeholder:text-gray-400 font-medium text-gray-900", errors.contact_email && "placeholder:text-red-400")}
                                                        placeholder="Enter email"
                                                        value={formData.contact_email || ''}
                                                        onChange={e => setFormData({ ...formData, contact_email: e.target.value })}
                                                    />
                                                </FormField>

                                                <div className="flex items-center gap-3 py-1 px-1">
                                                    <input
                                                        type="checkbox"
                                                        id="invite-vendor"
                                                        checked={inviteToNetwork}
                                                        onChange={(e) => setInviteToNetwork(e.target.checked)}
                                                        className="w-4 h-4 border-gray-300 text-[#dcf805] focus:ring-[#dcf805] cursor-pointer"
                                                    />
                                                    <label htmlFor="invite-vendor" className="text-[11px] text-gray-500 cursor-pointer">
                                                        Invite this vendor to the Vendor Network. <a href="#" className="text-gray-900 underline underline-offset-2">Learn more here ↗</a>
                                                    </label>
                                                </div>

                                                <div className="grid grid-cols-[180px_1fr] gap-4">
                                                    <div className="flex flex-col gap-1.5 px-3 py-2 border border-gray-200 focus-within:border-gray-900 transition-all relative bg-white min-h-[58px]">
                                                        <span className="text-[10px] text-gray-400 tracking-wider">Country</span>
                                                        <div className="flex items-center gap-2 h-[22px] relative">
                                                            <div className="flex-1">
                                                                <PhoneInput
                                                                    country={'us'}
                                                                    value={formData.contact_phone || ''}
                                                                    onChange={phone => setFormData({ ...formData, contact_phone: phone })}
                                                                    enableSearch
                                                                    inputStyle={{
                                                                        border: 'none',
                                                                        background: 'transparent',
                                                                        padding: 0,
                                                                        marginLeft: '44px',
                                                                        fontSize: '14px',
                                                                        color: '#111',
                                                                        width: '100px',
                                                                        height: '22px'
                                                                    }}
                                                                    buttonStyle={{
                                                                        background: 'transparent',
                                                                        border: 'none',
                                                                        padding: 0,
                                                                        position: 'absolute',
                                                                        left: 0,
                                                                        top: 0,
                                                                        height: '100%',
                                                                        width: '100%',
                                                                        zIndex: 10
                                                                    }}
                                                                    containerStyle={{
                                                                        border: 'none',
                                                                        background: 'transparent',
                                                                        height: '22px',
                                                                        width: 'auto'
                                                                    }}
                                                                    inputProps={{ readOnly: true }}
                                                                />
                                                            </div>
                                                            <ChevronsUpDown size={14} className="text-gray-400 shrink-0 pointer-events-none absolute right-0" />
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col gap-1.5 px-4 py-2 border border-gray-200 focus-within:border-gray-900 transition-all relative bg-white">
                                                        <span className="text-[10px] text-gray-400 tracking-wider">Phone</span>
                                                        <input
                                                            type="text"
                                                            placeholder="Phone"
                                                            className="w-full bg-transparent outline-none text-sm placeholder:text-gray-300 h-[22px]"
                                                            value={formData.contact_phone || ''}
                                                            onChange={e => setFormData({ ...formData, contact_phone: e.target.value })}
                                                        />
                                                    </div>
                                                </div>

                                                <FormFieldDropdown label="Contact type" id="contact_type">
                                                    <SearchableDropdown
                                                        id="contact_type"
                                                        options={options.contactTypes.map(t => ({ id: t, label: t }))}
                                                        value={formData.contact_type || ''}
                                                        onChange={val => setFormData({ ...formData, contact_type: val as string })}
                                                        placeholder="Contact type"
                                                        openDropdownId={openDropdownId}
                                                        setOpenDropdownId={setOpenDropdownId}
                                                    />
                                                </FormFieldDropdown>

                                                <FormField label="Notes" icon={<StickyNote size={14} />}>
                                                    <textarea
                                                        className="w-full bg-transparent outline-none text-sm placeholder:text-gray-300 min-h-[80px] py-1 resize-none"
                                                        placeholder="Add internal notes"
                                                        value={formData.contact_notes || ''}
                                                        onChange={e => setFormData({ ...formData, contact_notes: e.target.value })}
                                                    />
                                                </FormField>
                                            </div>
                                        </section>

                                        <section className="space-y-6">
                                            <div className="space-y-3">
                                                <h3 className="text-lg text-[#1A1919]">Payment details</h3>
                                                <div className="flex flex-col gap-1.5 px-3 py-2 border border-gray-200 focus-within:border-gray-900 transition-all relative bg-white">
                                                    <span className="text-[10px] text-gray-400 tracking-wider">Add payment details (required)</span>
                                                    <RichDropdown
                                                        id="payment"
                                                        options={[
                                                            { id: 'Request from the vendor', label: 'Request from the vendor', description: 'Ramp will email the vendor for their details', icon: <Mail size={16} /> },
                                                            { id: 'Skip for now', label: 'Skip for now', description: 'You can add this later', icon: <Ban size={16} className="text-red-600" /> }
                                                        ]}
                                                        value={formData.payment_type || 'Request from the vendor'}
                                                        onChange={val => setFormData({ ...formData, payment_type: val })}
                                                        openDropdownId={openDropdownId}
                                                        setOpenDropdownId={setOpenDropdownId}
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <h3 className="text-lg text-[#1A1919]">Tax details</h3>
                                                <div className="flex flex-col gap-1.5 px-3 py-2 border border-gray-200 focus-within:border-gray-900 transition-all relative bg-white">
                                                    <span className="text-[10px] text-gray-400 tracking-wider">Add tax details (required)</span>
                                                    <RichDropdown
                                                        id="tax"
                                                        options={[
                                                            { id: 'Request from the vendor', label: 'Request from the vendor', description: 'Ramp will email the vendor for details', icon: <Mail size={16} /> },
                                                            { id: 'Skip for now', label: 'Skip for now', description: 'You can add this later', icon: <Ban size={16} className="text-red-600" /> }
                                                        ]}
                                                        value={formData.tax_details || 'Request from the vendor'}
                                                        onChange={val => setFormData({ ...formData, tax_details: val })}
                                                        openDropdownId={openDropdownId}
                                                        setOpenDropdownId={setOpenDropdownId}
                                                    />
                                                </div>
                                            </div>
                                        </section>
                                    </>
                                )}

                                {formError && (
                                    <div className="p-4 bg-red-50 text-red-600 text-xs border border-red-100">
                                        {formError}
                                    </div>
                                )}
                            </div>
                        </form>
                    ) : (
                        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
                            <div className="px-8 pt-8 pb-4">
                                <button onClick={() => setStep(step - 1)} className="flex items-center text-sm text-gray-700 hover:underline transition-colors mb-4 w-fit">
                                    <ArrowLeft size={14} /> Back
                                </button>
                                <h2 className="text-4xl font-medium text-[#1A1919] tracking-tight truncate">Review vendor</h2>
                            </div>
                            <div className="px-8 pb-8 pt-8 space-y-6 animate-fade-in">
                                {formData.owner_ids && formData.owner_ids.length > 0 && (
                                    <section>
                                        <h3 className="text-xl text-[#1A1919] mb-4">Vendor owners</h3>
                                        <div className="space-y-2">
                                            {formData.owner_ids.map(id => {
                                                const owner = options.owners.find(o => o.id === id);
                                                return (
                                                    <div key={id} className="flex items-center gap-4 p-3 rounded-2xl border border-gray-200 bg-white">
                                                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-sm text-gray-500 border border-gray-100 overflow-hidden shrink-0">
                                                            {owner?.avatar_url ? <img src={owner.avatar_url} alt="" className="w-full h-full object-cover" /> : owner?.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-lg text-gray-900">{owner?.full_name}</span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>
                                )}

                                <section>
                                    <h3 className="text-xl text-[#1A1919] mb-4">Vendor details</h3>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-4 p-3 border border-gray-200 bg-white">
                                            <div className="w-12 h-6 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
                                                <Building2 size={24} />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-lg text-gray-900">{formData.vendor_name}</span>
                                                <span className="text-sm text-gray-400">{formData.id ? 'Creating a new exportable vendor' : ''}</span>
                                            </div>
                                        </div>
                                        {formData.contact_email && (
                                            <div className="flex items-center gap-4 p-3 border border-gray-200 bg-white">
                                                <div className="w-12 h-6 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
                                                    <Mail size={24} />
                                                </div>
                                                <span className="text-lg text-gray-900 truncate">{formData.contact_email}</span>
                                            </div>
                                        )}
                                    </div>
                                </section>

                                {(formData.payment_type !== 'Skip for now' || formData.tax_details !== 'Skip for now') && (
                                    <section>
                                        <h3 className="text-xl text-[#1A1919] mb-4">Vendor requests</h3>
                                        <div className="space-y-2">
                                            {formData.payment_type !== 'Skip for now' && (
                                                <div className="flex items-center gap-4 p-3 border border-gray-200 bg-white">
                                                    <div className="w-12 h-6 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
                                                        <Building2 size={24} />
                                                    </div>
                                                    <span className="text-md text-gray-900">Payment details</span>
                                                </div>
                                            )}
                                            {formData.tax_details !== 'Skip for now' && (
                                                <div className="flex items-center gap-4 p-3 border border-gray-200 bg-white">
                                                    <div className="w-12 h-6 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
                                                        <FileText size={24} />
                                                    </div>
                                                    <span className="text-md text-gray-900">Tax details</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-4 p-3 border border-gray-200 bg-white">
                                                <div className="w-12 h-6 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 border border-gray-100">
                                                    <Mail size={24} />
                                                </div>
                                                <span className="text-md text-gray-900">Ramp will send an email to the vendor for these requests after your bill is created</span>
                                            </div>
                                        </div>
                                    </section>
                                )}
                            </div>
                        </div>

                    )}

                </div>
                {/* Footer */}
                <div className="px-6 py-6 border-t border-gray-100 flex justify-between items-center bg-white sticky bottom-0 z-50">
                    {step === 3 ? (
                        <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="flex items-center gap-2 text-sm text-gray-900 hover:bg-gray-50 transition-all p-2"
                        >
                            <Edit size={18} />
                            <span className="underline underline-offset-4 decoration-1">Edit</span>
                        </button>
                    ) : step === 2 ? (
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3.5 border border-[#CC4400] text-sm text-[#CC4400] hover:underline transition-all active:scale-95 shadow-sm"
                        >
                            Discard changes
                        </button>
                    ) : <></>}
                    {step != 1 ? <button
                        type="submit"
                        form="vendor-form"
                        disabled={loading || step === 1}
                        className="px-8 py-3.5 bg-[#dcf805] hover:underline text-[#1A1919] text-sm shadow-md transition-all active:scale-95 disabled:opacity-40 flex items-center gap-2"
                        onClick={() => step === 3 && handleSubmit()}
                    >
                        {loading ? 'Saving...' : step === 3 ? 'Save vendor' : <>Continue <ArrowRight size={18} /></>}
                    </button> : <></>}
                </div>
            </div>
        </div >
    );
};

export default NewVendorModal;
