/**
 * Data access through the central Health Align API. The server checks who is signed in and only
 * returns or changes the rows that person may use.
 */
import { dataApi, haApi, type ApiResult } from './haClient';

export type ApiResponse<T = any> = ApiResult<T>;
export type ApiRequestData = Record<string, any>;

const quote = (q: string) => q.replace(/'/g, "''").replace(/%/g, '');
const SEARCH: Record<string, [string, string[]]> = {
    doctor: ['doctors', ['name', 'specialization', 'city']], chamber: ['chambers', ['name', 'address', 'city']],
    medicine: ['medicines', ['name', 'generic_name', 'brand']], lab: ['labs', ['name', 'services', 'city']], lab_test: ['lab_tests', ['name', 'description']],
};

class HealthAlignAPI {
    read<T = any>(table: string, where: string): Promise<ApiResponse<T[]>> { return dataApi.read<T>(table, where); }
    getSelected<T = any>(table: string, where: string, _fields?: string): Promise<ApiResponse<T[]>> { return dataApi.read<T>(table, where); }
    create<T = any>(table: string, data: ApiRequestData, _where?: string): Promise<ApiResponse<T>> { return dataApi.create<T>(table, data); }
    /** `where` may be the row id. `orCreate` adds the row when nothing matches. */
    async update<T = any>(table: string, where: string | number, data: ApiRequestData, orCreate?: boolean): Promise<ApiResponse<T>> {
        const res = await dataApi.update<T>(table, where, data);
        return res.err && res.status === 404 && orCreate ? dataApi.create<T>(table, data) : res;
    }
    delete(table: string, where: string | number): Promise<ApiResponse> { return dataApi.remove(table, where); }
    async search<T = any>(category: string, query: string, _location?: unknown): Promise<ApiResponse<T[]>> {
        const [table, cols] = SEARCH[category.replace(/s$/, '')] ?? SEARCH.doctor;
        return dataApi.read<T>(table, cols.map((c) => `${c} LIKE '%${quote(query)}%'`).join(' OR ') + ' LIMIT 100');
    }
    async getStats(): Promise<{ users: number; doctors: number; facilities: number }> {
        const res = await haApi('stats');
        return res.data ?? { users: 0, doctors: 0, facilities: 0 };
    }
}
export const apiService = new HealthAlignAPI();
export default HealthAlignAPI;
