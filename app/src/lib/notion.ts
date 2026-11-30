/**
 * Netso Energy — local lead-draft ledger.
 *
 * This module contains no CRM credential and calls no provider API. It only
 * keeps a draft in this browser's localStorage so a visitor can review it
 * before using the WhatsApp handoff. Netso receives nothing until the visitor
 * presses Send in WhatsApp. A future server-side adapter would need its own
 * protected endpoint and runtime-only credentials.
 */
export interface FeasibilityLead {
  facilityType: string;
  roofArea: string;
  monthlySpend: string;
  contactName: string;
  orgName: string;
  email: string;
  phone: string;
  notes?: string;
  estimatedTariff?: string;
  timestamp?: string;
}

export interface LeadDraftResult {
  storedLocally: boolean;
  message: string;
}

const LOCAL_STORAGE_KEY = "netso_feasibility_leads_ledger";

function recordLeadLocally(lead: FeasibilityLead): boolean {
  try {
    const existing = localStorage.getItem(LOCAL_STORAGE_KEY);
    const leads: FeasibilityLead[] = existing ? JSON.parse(existing) : [];
    leads.unshift({ ...lead, timestamp: lead.timestamp || new Date().toISOString() });
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(leads));
    return true;
  } catch (error) {
    console.warn("[Netso / Dispatch] Local lead persistence skipped:", error);
    return false;
  }
}

/**
 * Saves a local draft for the WhatsApp-first handoff. There is no CRM sync and
 * no network request: `storedLocally` reports whether localStorage accepted the
 * draft, and the caller must always offer the WhatsApp handoff regardless.
 */
export async function recordLeadForDispatch(lead: FeasibilityLead): Promise<LeadDraftResult> {
  const leadWithTime: FeasibilityLead = {
    ...lead,
    timestamp: lead.timestamp || new Date().toISOString(),
    estimatedTariff: lead.estimatedTariff,
  };
  const storedLocally = recordLeadLocally(leadWithTime);
  return {
    storedLocally,
    message: storedLocally
      ? "Draft saved on this device. Send via WhatsApp to contact Netso."
      : "Could not save the local draft. Contact Netso directly through WhatsApp.",
  };
}

export function getLocalLeads(): FeasibilityLead[] {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}
