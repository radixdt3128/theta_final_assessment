export interface Vendor {
    id: number;
    vendor_name: string;
    description?: string;

    // Relations
    owners?: {
        full_name: string;
        avatar_url?: string;
    }[];
    department?: {
        name: string;
    };
    category?: {
        name: string;
    };
    entity?: {
        name: string;
    };

    // Financials
    spend_365_days: number;
    spend_30_days: number;
    last_payment_amount?: number; // kept for legacy compat if needed
    last_payment_date?: string;

    // Payment
    payment_type?: string;
    bank_name?: string;
    bank_account_no?: string;
    location?: string;

    // Status & Meta
    status: string;
    contract_on_file: boolean;
    documents_on_file?: boolean;
    created_at: string;

    // New Fields
    tax_verification_status?: string;
    is_1099_eligible_2024?: boolean;
    is_1099_eligible_2025?: boolean;
    tax_form_status?: string;
    contact_first_name?: string;
    contact_last_name?: string;
    contact_email?: string;
    contact_phone?: string;
    contact_type?: string;
    contact_notes?: string;
    vendor_rating?: number;

    // IDs for forms
    owner_ids?: number[];
    department_id?: number;
    category_id?: number;
    entity_id?: number;
    external_id?: string;
    state?: string;
    country?: string;
    tax_details?: string;
}

export type SortOrder = 'asc' | 'desc';

export interface VendorPaginatedResponse {
    total: number;
    items: Vendor[];
}
