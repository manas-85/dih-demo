import axios from 'axios';

export interface TicketTypeItem {
  id: string | number;
  name: string;
}

export interface TicketTypesResponse {
  data?: TicketTypeItem[];
  items?: TicketTypeItem[];
  result?: TicketTypeItem[];
  [key: string]: any;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') || '';

export async function fetchTicketTypes(signal?: AbortSignal): Promise<TicketTypeItem[]> {
  const url = `${API_BASE_URL}/api/v1/tickets/types`;
  const { data } = await axios.get<TicketTypesResponse | TicketTypeItem[]>(url, {
    timeout: 15000,
    signal,
  });

  if (Array.isArray(data)) return data;
  if (Array.isArray((data as any)?.data)) return (data as any).data;
  if (Array.isArray((data as any)?.items)) return (data as any).items;
  if (Array.isArray((data as any)?.result)) return (data as any).result;
  return [];
}


