export const toPage = (value?: string) => Math.max(1, Math.floor(Number(value)) || 1);

export const pageCount = (totalItems: number, pageSize: number) => Math.max(1, Math.ceil(totalItems / pageSize));